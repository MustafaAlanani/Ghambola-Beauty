// Product names, sizes, prices and artwork supplied by Ghambola Beauty.
// Catalog display only; checkout is disabled. Confirmation and social contacts await owner input.
window.STORE_CONFIG = {
  apiBase: '',
  demo: true,
  support: [
  {
    "label": "01070513004",
    "url": "tel:+201070513004"
  },
  {
    "label": "01031115950",
    "url": "tel:+201031115950"
  },
  {
    "label": "01035930931",
    "url": "tel:+201035930931"
  },
  {
    "label": "01035933548",
    "url": "tel:+201035933548"
  },
  {
    "label": "01035933147",
    "url": "tel:+201035933147"
  },
  {
    "label": "01031115783",
    "url": "tel:+201031115783"
  },
  {
    "label": "01035939543",
    "url": "tel:+201035939543"
  },
  {
    "label": "01050585096",
    "url": "tel:+201050585096"
  },
  {
    "label": "01035935950",
    "url": "tel:+201035935950"
  },
  {
    "label": "01272692195",
    "url": "tel:+201272692195"
  },
  {
    "label": "01023230407",
    "url": "tel:+201023230407"
  }
],
  confirmation: [],
  socials: [
    {label:'فيسبوك',platform:'facebook',url:'https://www.facebook.com/share/1E5oLbGSiZ/?mibextid=wwXIfr'},
    {label:'فيسبوك - الصفحة الثانية',platform:'facebook',url:'https://www.facebook.com/share/1JiQdGAPmH/?mibextid=wwXIfr'},
    {label:'تيك توك',platform:'tiktok',url:'https://www.tiktok.com/@ghambooolaaa?_r=1&_t=ZS-9CELek1LdHm'}
  ],
  acceptingOrders: false,
  paymentMethods: [],
  shippingRates: {},
  products: [
    {id:'scalp-spray',name:'البخاخ',warning:'تحذير: يُمنع استخدامه أثناء الحمل أو الرضاعة الطبيعية.',category:'العناية بالشعر',english:'Anti-Hair Loss Spray',summary:'بخاخ مخصص للعناية بالشعر وفروة الرأس.',usage:'حسب بطاقة المنتج: يُستخدم على فروة الرأس من مرتين إلى 3 مرات يوميًا.',image:'assets/products/scalp-spray.webp',crop:[0.035,0.183,0.445,0.79,1235,1274],accent:'#164b9b',variants:[{id:'scalp-spray-120',size:'120 مل',price:380,stock:null}]},
    {id:'mascara',name:'الماسكرا',category:'المكياج',english:'Ghambola Mascara',summary:'ماسكرا لإبراز الرموش وإضفاء مظهر أكثر كثافة وطولًا.',usage:'توضع على الرموش من الجذور حتى الأطراف.',image:'assets/products/mascara.webp',crop:[0.0,0.313,0.575,0.60,1254,1254],accent:'#a6482a',variants:[{id:'mascara-standard',size:'',price:280,stock:null}]},
    {id:'shampoo',name:'شامبو',category:'العناية بالشعر',english:'Strengthening & Nourishing Shampoo',summary:'شامبو لتنظيف الشعر والعناية بنعومته ولمعانه، لجميع أنواع الشعر.',usage:'',image:'assets/products/shampoo.webp',crop:[0.025,0.235,0.53,0.72,1254,1254],accent:'#306c29',variants:[{id:'shampoo-125',size:'125 مل',price:120,stock:null},{id:'shampoo-200',size:'200 مل',price:205,stock:null}]},
    {id:'rose-sand',name:'الشمعة المنورة',category:'العناية بالشعر',english:'Rose & Sand Indulation',summary:'تركيبة للعناية بالشعر من زيت السعد وزيت الورد والترمس المر، وفقًا لبطاقة المنتج.',usage:'بعد غسل الشعر، توضع كمية مناسبة على فروة الرأس وتدلك بلطف، حسب بطاقة المنتج.',image:'assets/products/rose-sand.webp',crop:[0.035,0.018,0.475,0.84,1254,1254],accent:'#8d2278',variants:[{id:'rose-sand-100',size:'100 مل',price:290,stock:null}]},
    {id:'rapunzel-oil',name:'زيت روبانزل',category:'العناية بالشعر',english:'30 Oil • Rich in Argan Oil',summary:'زيت للعناية بالشعر والأطراف ومنحه مظهرًا ناعمًا ولامعًا.',usage:'توضع كمية مناسبة من الزيت على الشعر.',image:'assets/products/rapunzel-oil.webp',crop:[0.04,0.203,0.477,0.78,1254,1254],accent:'#b9222e',variants:[{id:'rapunzel-oil-125',size:'125 مل',price:240,stock:null}]},
    {id:'conditioner',name:'بلسم',category:'العناية بالشعر',english:'Balsam Conditioner',summary:'بلسم لترطيب الشعر وتسهيل فك التشابك، وإضفاء نعومة ولمعان.',usage:'بعد الشامبو، توضع كمية مناسبة على الشعر وتترك لبضع دقائق ثم تشطف جيدًا.',image:'assets/products/conditioner.webp',crop:[0.07,0.205,0.468,0.76,1254,1254],accent:'#56852c',variants:[{id:'conditioner-125',size:'125 مل',price:120,stock:null}]},
    {id:'rose-water',name:'ماء ورد',category:'العناية بالبشرة',categories:['العناية بالبشرة','العناية بالشعر'],english:'Rose Water • Natural Freshness',summary:'ماء ورد منعش للعناية بالبشرة والشعر.',usage:'',image:'assets/products/rose-water.webp',crop:[0.035,0.16,0.47,0.83,1024,1536],accent:'#d75c82',variants:[{id:'rose-water-200',size:'200 مل',price:115,stock:null}]},
    {id:'hair-mask',name:'حمام كريم',category:'العناية بالشعر',english:'Beauty Hair Mask',summary:'حمام كريم للعناية بالشعر الجاف والتالف ومنحه نعومة ولمعانًا.',usage:'يوضع على الشعر بعد غسله، ويترك لمدة مناسبة ثم يشطف جيدًا، وفقًا لإرشادات المنتج.',image:'assets/products/hair-mask.webp',crop:[0.035,0.30,0.52,0.545,1254,1254],accent:'#e35c22',variants:[{id:'hair-mask-200',size:'200 مل',price:185,stock:null},{id:'hair-mask-350',size:'350 مل',price:290,stock:null}]},
    {id:'styling-cream',name:'كريم تصفيف',category:'العناية بالشعر',english:'Hair Cream',summary:'كريم لتسهيل تصفيف الشعر وتقليل الهيشان وإضفاء نعومة ولمعان.',usage:'',image:'assets/products/styling-cream.webp',crop:[0.06,0.194,0.53,0.66,1254,1254],accent:'#d11a6a',variants:[{id:'styling-cream-125',size:'125 مل',price:175,stock:null},{id:'styling-cream-250',size:'250 مل',price:280,stock:null}]},
    {id:'anti-dandruff',name:'شامبو للقشرة',category:'العناية بالشعر',english:'Anti Dandruff Shampoo',summary:'شامبو مخصص لتنظيف فروة الرأس والعناية بالشعر المعرض للقشرة.',usage:'يستخدم على الشعر المبلل مع التدليك بلطف، ثم يشطف جيدًا.',image:'assets/products/anti-dandruff.webp',crop:[0.045,0.214,0.49,0.76,1254,1254],accent:'#52872c',variants:[{id:'anti-dandruff-200',size:'200 مل',price:290,stock:null}]},
    {id:'hair-serum',name:'سيرم',category:'العناية بالشعر',english:'Hair Serum • Color & UV Protection',summary:'سيرم خفيف للعناية بالشعر الجاف والتالف، لإضفاء نعومة ولمعان.',usage:'توضع كمية مناسبة على الشعر الجاف أو المبلل، حسب بطاقة المنتج.',image:'assets/products/hair-serum.webp',crop:[0.06,0.194,0.44,0.79,1254,1254],accent:'#b62538',variants:[{id:'hair-serum-120',size:'120 مل',price:290,stock:null}]},
    {id:'whitening-cream',name:'كريم التفتيح',category:'العناية بالبشرة',english:'Whitening Cream',summary:'كريم للعناية بالبشرة وترطيبها وإضفاء نعومة وإشراقة، وفقًا لبطاقة المنتج.',usage:'حسب بطاقة المنتج: يُستخدم على بشرة نظيفة ويُدلك بلطف حتى يمتص.',image:'assets/products/whitening-cream.webp',crop:[0.115,0.012,0.415,0.801,1400,1400],accent:'#d70a6a',variants:[{id:'whitening-cream-350',size:'350 مل',price:365,stock:null}]}
  ]
};
