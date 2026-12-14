import http from 'node:http';
import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
const {Pool}=pg;
const govs=new Set(['القاهرة','الجيزة','الإسكندرية','الدقهلية','البحر الأحمر','البحيرة','الفيوم','الغربية','الإسماعيلية','المنوفية','المنيا','القليوبية','الوادي الجديد','السويس','أسوان','أسيوط','بني سويف','بورسعيد','دمياط','الشرقية','جنوب سيناء','كفر الشيخ','مطروح','الأقصر','قنا','شمال سيناء','سوهاج']);
const allowedOrigins=new Set((process.env.STORE_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean));
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is required');
const db=new Pool({connectionString:process.env.DATABASE_URL,max:8,connectionTimeoutMillis:5000});
await db.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
const adminUser=process.env.ADMIN_USERNAME, adminPassword=process.env.ADMIN_PASSWORD;
if(adminUser&&adminPassword&&adminPassword.length>=16){const salt=randomBytes(16).toString('hex');const hash=scryptSync(adminPassword,salt,64).toString('hex');await db.query('INSERT INTO staff(username,salt,password_hash,role) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[adminUser,salt,hash,'admin'])}
const err=(status,message)=>Object.assign(new Error(message),{status});
const str=(x,max,min=1)=>{if(typeof x!=='string'||x.trim().length<min||x.trim().length>max)throw err(400,'البيانات غير صحيحة');return x.trim()};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const safeUrl=x=>{if(!x)return '';let u;try{u=new URL(x)}catch{throw err(400,'رابط غير صحيح')};if(u.protocol!=='https:'||u.username||u.password)throw err(400,'يجب استخدام رابط HTTPS');return u.href};
const valueMoney=x=>{if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>1000000)throw err(400,'قيمة سعر غير صحيحة');return Math.round(x*100)};
const hashToken=x=>createHash('sha256').update(x).digest('hex');
const sessions=new Map();
function limit(key,max,windowMs){const now=Date.now(),entry=sessions.get(key);if(!entry||entry.until<now){sessions.set(key,{count:1,until:now+windowMs});return}if(++entry.count>max)throw err(429,'حاول مرة أخرى لاحقًا')}
setInterval(()=>{for(const [k,v] of sessions)if(v.until<Date.now())sessions.delete(k)},60_000).unref();
async function body(req){let n=0,parts=[];for await(const chunk of req){n+=chunk.length;if(n>65536)throw err(413,'الطلب كبير جدًا');parts.push(chunk)}try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw err(400,'بيانات غير صحيحة')}}
async function settings(client=db){const r=await client.query("SELECT value FROM settings WHERE key='store'");return r.rows[0].value}
function catalogProduct(p){return {id:p.id,name:p.name,category:p.category,price:p.price_piasters/100,stock:p.stock,image:p.image,usage:p.usage,video:p.video}}
async function who(req,adminOnly=false){const m=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'');if(!m)throw err(401,'سجل الدخول أولًا');const r=await db.query('SELECT s.username,s.role FROM staff_sessions t JOIN staff s ON s.username=t.username WHERE token_hash=$1 AND expires_at>now() AND active=true',[hashToken(m[1])]);if(!r.rowCount)throw err(401,'انتهت الجلسة');if(adminOnly&&r.rows[0].role!=='admin')throw err(403,'غير مصرح');return r.rows[0]}
async function tx(fn){const c=await db.connect();try{await c.query('BEGIN');const r=await fn(c);await c.query('COMMIT');return r}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
async function submitOrder(b){if(!uuid(b.requestId)||!Array.isArray(b.items)||b.items.length<1||b.items.length>30)throw err(400,'حقيبة غير صحيحة');
  const name=str(b.name,100,2),phone=str(b.phone,25).replace(/[\s-]/g,'');
  if(!/^(?:\+20|0020|0)1[0125]\d{8}$/.test(phone))throw err(400,'أدخلي رقم موبايل مصري صحيح');
  const governorate=str(b.governorate,30),city=str(b.city,100,2),address=str(b.address,500,5),payment=str(b.paymentMethod,30);
  if(!govs.has(governorate))throw err(400,'المحافظة غير صحيحة');
  const quantities=new Map();for(const item of b.items){if(!uuid(item.productId)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>20)throw err(400,'الكمية غير صحيحة');const total=(quantities.get(item.productId)||0)+item.quantity;if(total>20)throw err(400,'الكمية تتجاوز الحد');quantities.set(item.productId,total)}
  try{return await tx(async c=>{const old=await c.query('SELECT id FROM orders WHERE request_id=$1',[b.requestId]);if(old.rowCount)return {orderId:old.rows[0].id};
    const cfg=await settings(c);
    if(!cfg.acceptingOrders)throw err(503,'المتجر لا يستقبل طلبات حاليًا');
    if(!cfg.paymentMethods.some(x=>x.id===payment)||payment!=='cod')throw err(400,'طريقة الدفع غير متاحة');
    const shipping=cfg.shippingRates[governorate];if(typeof shipping!=='number')throw err(400,'الشحن غير متاح للمحافظة');
    const rows=(await c.query('SELECT * FROM products WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE',[[...quantities.keys()]])).rows;
    if(rows.length!==quantities.size)throw err(400,'بعض المنتجات غير متاحة');
    let subtotal=0;for(const p of rows){const q=quantities.get(p.id);if(!p.active||p.stock<q)throw err(409,'الكمية المطلوبة غير متاحة');subtotal+=p.price_piasters*q}
    const ship=valueMoney(shipping),total=subtotal+ship;if(total>2147483647)throw err(400,'قيمة الطلب تتجاوز الحد');
    const id=randomUUID();await c.query('INSERT INTO orders(id,request_id,customer_name,phone,governorate,city,address,payment_method,subtotal_piasters,shipping_piasters,total_piasters) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',[id,b.requestId,name,phone,governorate,city,address,payment,subtotal,ship,total]);
    for(const p of rows){const q=quantities.get(p.id);await c.query('UPDATE products SET stock=stock-$1 WHERE id=$2',[q,p.id]);await c.query('INSERT INTO order_items VALUES($1,$2,$3,$4,$5)',[id,p.id,p.name,q,p.price_piasters])}return {orderId:id}
  })}catch(e){if(e.code==='23505'){const old=await db.query('SELECT id FROM orders WHERE request_id=$1',[b.requestId]);if(old.rowCount)return {orderId:old.rows[0].id}}throw e}}
function cleanLinks(a){if(!Array.isArray(a)||a.length>10)throw err(400,'قائمة الروابط غير صحيحة');return a.map(x=>({label:str(x.label,80),url:/^tel:\+?[0-9]+$/.test(x.url)?x.url:safeUrl(str(x.url,500))}))}
function cleanSettings(b){if(typeof b.acceptingOrders!=='boolean'||!b.shippingRates||typeof b.shippingRates!=='object'||Array.isArray(b.shippingRates)||!Array.isArray(b.paymentMethods))throw err(400,'الإعدادات غير صحيحة');const shippingRates={};for(const [k,v] of Object.entries(b.shippingRates)){if(!govs.has(k))throw err(400,'محافظة غير صحيحة');shippingRates[k]=valueMoney(v)/100}
  const paymentMethods=b.paymentMethods.some(p=>p.id==='cod')?[{id:'cod',label:'الدفع عند الاستلام'}]:[];
  if(b.acceptingOrders&&(!paymentMethods.length||!Object.keys(shippingRates).length))throw err(400,'اضبطي الدفع والشحن أولًا');
  return {acceptingOrders:b.acceptingOrders,paymentMethods,shippingRates,support:cleanLinks(b.support||[]),confirmation:cleanLinks(b.confirmation||[]),socials:cleanLinks(b.socials||[])}}
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const server=http.createServer(async(req,res)=>{const origin=req.headers.origin;const cors=origin&&allowedOrigins.has(origin)?{'Access-Control-Allow-Origin':origin,'Vary':'Origin','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization'}:{};const send=(code,value)=>{res.writeHead(code,{...headers,...cors});res.end(JSON.stringify(value))};try{
  if(origin&&!allowedOrigins.has(origin))throw err(403,'غير مصرح');
  if(req.method==='OPTIONS'){res.writeHead(204,cors);return res.end()}
  const ip=req.socket.remoteAddress||'unknown';const url=new URL(req.url,'http://localhost'),p=url.pathname,m=req.method;
  if(m==='GET'&&p==='/health'){await db.query('SELECT 1');return send(200,{ok:true})}
  if(m==='GET'&&p==='/api/catalog'){const cfg=await settings();const q=await db.query('SELECT * FROM products WHERE active=true ORDER BY created_at DESC');return send(200,{...cfg,products:q.rows.map(catalogProduct)})}
  if(m==='POST'&&p==='/api/orders'){limit('order:'+ip,15,60000);return send(201,await submitOrder(await body(req)))}
  if(m==='POST'&&p==='/api/admin/login'){limit('login:'+ip,8,300000);const b=await body(req),username=str(b.username,100),password=str(b.password,256);const q=await db.query('SELECT * FROM staff WHERE username=$1 AND active=true',[username]);const s=q.rows[0],hash=scryptSync(password,s?.salt||'00000000000000000000000000000000',64);if(!s||!timingSafeEqual(hash,Buffer.from(s.password_hash,'hex')))throw err(401,'بيانات الدخول غير صحيحة');const token=randomBytes(32).toString('hex');await db.query("INSERT INTO staff_sessions(token_hash,username,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hashToken(token),s.username]);return send(200,{token,role:s.role})}
  if(m==='POST'&&p==='/api/admin/logout'){await who(req);await db.query('DELETE FROM staff_sessions WHERE token_hash=$1',[hashToken(req.headers.authorization.slice(7))]);return send(200,{ok:true})}
  if(m==='GET'&&p==='/api/admin/orders'){await who(req);const q=await db.query("SELECT o.*, COALESCE((SELECT json_agg(i ORDER BY i.product_name) FROM order_items i WHERE i.order_id=o.id),'[]'::json) AS items FROM orders o ORDER BY created_at DESC LIMIT 200");return send(200,{orders:q.rows})}
  if(m==='PUT'&&/^\/api\/admin\/orders\/[^/]+\/status$/.test(p)){await who(req);const id=p.split('/')[4],b=await body(req);if(!uuid(id))throw err(400,'رقم طلب غير صحيح');const allowed={new:['confirmed','cancelled'],confirmed:['shipping','cancelled'],shipping:['delivered']};await tx(async c=>{const q=await c.query('SELECT status FROM orders WHERE id=$1 FOR UPDATE',[id]);if(!q.rowCount)throw err(404,'الطلب غير موجود');const old=q.rows[0].status;if(!allowed[old]?.includes(b.status))throw err(409,'لا يمكن تغيير الحالة بهذه الطريقة');if(b.status==='cancelled'){const items=(await c.query('SELECT product_id,quantity FROM order_items WHERE order_id=$1 ORDER BY product_id',[id])).rows;for(const i of items)await c.query('UPDATE products SET stock=stock+$1 WHERE id=$2',[i.quantity,i.product_id])}await c.query('UPDATE orders SET status=$1 WHERE id=$2',[b.status,id])});return send(200,{ok:true})}
  if(m==='GET'&&p==='/api/admin/products'){await who(req,true);const q=await db.query('SELECT * FROM products ORDER BY created_at DESC');return send(200,{products:q.rows.map(p=>({...catalogProduct(p),active:p.active}))})}
  if(m==='PUT'&&p==='/api/admin/products'){await who(req,true);const b=await body(req);const id=b.id||randomUUID();if(!uuid(id)||!Number.isInteger(b.stock)||b.stock<0||b.stock>1000000||typeof b.active!=='boolean')throw err(400,'بيانات المنتج غير صحيحة');const vals=[id,str(b.name,150),str(b.category,100),valueMoney(b.price),b.stock,safeUrl(b.image),str(b.usage||'',3000,0),safeUrl(b.video),b.active];await db.query('INSERT INTO products(id,name,category,price_piasters,stock,image,usage,video,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,category=EXCLUDED.category,price_piasters=EXCLUDED.price_piasters,stock=EXCLUDED.stock,image=EXCLUDED.image,usage=EXCLUDED.usage,video=EXCLUDED.video,active=EXCLUDED.active',vals);return send(200,{id})}
  if(m==='GET'&&p==='/api/admin/settings'){await who(req,true);return send(200,await settings())}
  if(m==='PUT'&&p==='/api/admin/settings'){await who(req,true);const cfg=cleanSettings(await body(req));await db.query("UPDATE settings SET value=$1::jsonb WHERE key='store'",[JSON.stringify(cfg)]);return send(200,{ok:true})}
  if(m==='POST'&&p==='/api/admin/staff'){await who(req,true);const b=await body(req),username=str(b.username,100,3),password=str(b.password,256,16);if(!['admin','confirmation'].includes(b.role))throw err(400,'صلاحية غير صحيحة');const salt=randomBytes(16).toString('hex'),hash=scryptSync(password,salt,64).toString('hex');await db.query('INSERT INTO staff(username,salt,password_hash,role) VALUES($1,$2,$3,$4)',[username,salt,hash,b.role]);return send(201,{ok:true})}
  throw err(404,'المسار غير موجود');
}catch(e){if(!e.status)console.error('API error:',e.code||e.name);send(e.status||500,{error:e.status?e.message:'حدث خطأ مؤقت. حاولي مرة أخرى.'})}});
server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
