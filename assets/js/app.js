const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

const state={
  lang:localStorage.tbLang||"ar",
  theme:localStorage.tbTheme||"light",
  favorites:JSON.parse(localStorage.tbFav||"[]"),
  category:"all"
};

const tools=[
{id:"word-counter",icon:"Aa",cat:"text",name:{ar:"عداد الكلمات",en:"Word Counter"},desc:{ar:"احسب الكلمات والحروف والأسطر والزمن التقريبي للقراءة.",en:"Count words, characters, lines and estimated reading time."}},
{id:"case-converter",icon:"Aa",cat:"text",name:{ar:"تحويل حالة النص",en:"Case Converter"},desc:{ar:"حوّل النص إلى UPPERCASE أو lowercase أو Title Case.",en:"Convert text to upper, lower or title case."}},
{id:"text-cleaner",icon:"✦",cat:"text",name:{ar:"تنظيف النص",en:"Text Cleaner"},desc:{ar:"إزالة المسافات الزائدة والأسطر الفارغة وتوحيد النص.",en:"Remove extra spaces, blank lines and normalize text."}},
{id:"json-formatter",icon:"{}",cat:"developer",name:{ar:"منسق JSON",en:"JSON Formatter"},desc:{ar:"نسّق JSON وتحقق من صحته مع معالجة أخطاء واضحة.",en:"Format and validate JSON with clear errors."}},
{id:"base64",icon:"64",cat:"developer",name:{ar:"Base64 Encoder",en:"Base64 Encoder"},desc:{ar:"ترميز وفك ترميز النصوص بصيغة Base64.",en:"Encode and decode text using Base64."}},
{id:"url-encoder",icon:"↗",cat:"developer",name:{ar:"URL Encoder",en:"URL Encoder"},desc:{ar:"ترميز وفك ترميز مكونات الروابط بأمان.",en:"Encode and decode URL components."}},
{id:"color-converter",icon:"◉",cat:"developer",name:{ar:"محول الألوان",en:"Color Converter"},desc:{ar:"تحويل HEX وRGB مع معاينة اللون.",en:"Convert HEX and RGB with live preview."}},
{id:"password",icon:"⌁",cat:"security",name:{ar:"مولد كلمات المرور",en:"Password Generator"},desc:{ar:"أنشئ كلمات مرور قوية مع خيارات الطول والرموز.",en:"Generate strong passwords with length and symbol controls."}},
{id:"hash",icon:"#",cat:"security",name:{ar:"Hash Generator",en:"Hash Generator"},desc:{ar:"أنشئ SHA-256 وSHA-384 وSHA-512 محليًا.",en:"Create SHA-256, SHA-384 and SHA-512 hashes locally."}},
{id:"percentage",icon:"%",cat:"calc",name:{ar:"حاسبة النسبة",en:"Percentage Calculator"},desc:{ar:"احسب النسبة المئوية والزيادة والنقصان.",en:"Calculate percentages, increases and decreases."}},
{id:"bmi",icon:"⚖",cat:"calc",name:{ar:"حاسبة BMI",en:"BMI Calculator"},desc:{ar:"احسب مؤشر كتلة الجسم بشكل سريع.",en:"Quickly calculate body mass index."}},
{id:"unit",icon:"⇄",cat:"convert",name:{ar:"محول الوحدات",en:"Unit Converter"},desc:{ar:"تحويلات شائعة للطول والوزن ودرجة الحرارة.",en:"Common length, weight and temperature conversions."}},
{id:"timestamp",icon:"◷",cat:"convert",name:{ar:"Unix Timestamp",en:"Unix Timestamp"},desc:{ar:"تحويل الوقت بين التاريخ وUnix timestamp.",en:"Convert between dates and Unix timestamps."}},
{id:"image-data",icon:"▣",cat:"image",name:{ar:"صورة إلى Data URL",en:"Image to Data URL"},desc:{ar:"حوّل صورة إلى Data URL للاستخدام في المشاريع.",en:"Convert an image to a Data URL locally."}},
{id:"lorem",icon:"¶",cat:"text",name:{ar:"Lorem Ipsum",en:"Lorem Ipsum"},desc:{ar:"أنشئ نصًا تجريبيًا بعدد فقرات تختاره.",en:"Generate placeholder text with your chosen paragraphs."}},
{id:"stopwatch",icon:"⏱",cat:"calc",name:{ar:"ساعة إيقاف",en:"Stopwatch"},desc:{ar:"ساعة إيقاف بسيطة ودقيقة للاستخدام اليومي.",en:"A clean, precise everyday stopwatch."}}
];

const cats={
  all:{ar:"الكل",en:"All"},
  text:{ar:"النصوص",en:"Text"},
  developer:{ar:"المطورين",en:"Developer"},
  security:{ar:"الأمان",en:"Security"},
  calc:{ar:"الحساب",en:"Calculators"},
  convert:{ar:"التحويل",en:"Converters"},
  image:{ar:"الصور",en:"Images"}
};

const t=o=>o[state.lang];

function renderCats(){
  const el=$("#categories");

  el.innerHTML=Object.entries(cats)
    .map(([k,v])=>`
      <button class="chip ${state.category===k?"active":""}" data-cat="${k}">
        ${t(v)}
      </button>
    `)
    .join("");

  $$(".chip").forEach(b=>{
    b.onclick=()=>{
      state.category=b.dataset.cat;
      render();
    };
  });
}

function card(x){
  const fav=state.favorites.includes(x.id);

  return `
    <article class="tool-card">
      <div class="tool-top">
        <span class="tool-icon">${x.icon}</span>

        <button
          class="fav ${fav?"active":""}"
          data-fav="${x.id}"
          title="Favorite"
          aria-label="Favorite">
          ★
        </button>
      </div>

      <h3>${t(x.name)}</h3>
      <p>${t(x.desc)}</p>

      <button class="open" data-open="${x.id}">
        ${state.lang==="ar"?"فتح الأداة":"Open tool"} →
      </button>
    </article>
  `;
}

function render(){
  renderCats();

  const search=$("#search");
  const q=search ? search.value.trim().toLowerCase() : "";

  const list=tools.filter(x=>
    (state.category==="all"||x.cat===state.category) &&
    (
      t(x.name).toLowerCase().includes(q) ||
      t(x.desc).toLowerCase().includes(q)
    )
  );

  $("#toolsGrid").innerHTML=list.length
    ? list.map(card).join("")
    : `
      <div class="empty-state">
        <p>
          ${state.lang==="ar"
            ?"لا توجد نتائج مطابقة."
            :"No matching tools."}
        </p>
      </div>
    `;

  bindCards();
  renderFav();
}

function renderFav(){
  const list=tools.filter(x=>state.favorites.includes(x.id));
  const el=$("#favoritesGrid");

  if(!el) return;

  el.classList.toggle("empty-state",!list.length);

  el.innerHTML=list.length
    ? list.map(card).join("")
    : `
      <p>
        ${state.lang==="ar"
          ?"اضغط ⭐ على أي أداة لتظهر هنا."
          :"Press ⭐ on any tool to show it here."}
      </p>
    `;

  bindCards();
}

function bindCards(){
  $$("[data-open]").forEach(b=>{
    b.onclick=()=>openTool(b.dataset.open);
  });

  $$("[data-fav]").forEach(b=>{
    b.onclick=()=>{
      const id=b.dataset.fav;

      state.favorites=state.favorites.includes(id)
        ? state.favorites.filter(x=>x!==id)
        : [...state.favorites,id];

      localStorage.tbFav=JSON.stringify(state.favorites);

      render();
    };
  });
}

function field(label,type="text",id="input",value=""){
  return `
    <label>${label}</label>
    <input id="${id}" type="${type}" value="${value}">
  `;
}

function area(label,id="input"){
  return `
    <label>${label}</label>
    <textarea
      id="${id}"
      placeholder="${
        state.lang==="ar"
          ?"اكتب أو الصق النص هنا..."
          :"Type or paste here..."
      }"></textarea>
  `;
}

function openTool(id){
  const x=tools.find(a=>a.id===id);

  if(!x) return;

  $("#modalIcon").textContent=x.icon;
  $("#modalTitle").textContent=t(x.name);
  $("#toolBody").innerHTML=toolUI(id);

  $("#modal").classList.add("show");
  $("#modal").setAttribute("aria-hidden","false");

  wireTool(id);
}

function closeModal(){
  const modal=$("#modal");

  if(!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden","true");
}

function toolUI(id){
  const ar=state.lang==="ar";

  if(id==="word-counter"){
    return `
      <div class="tool-form">
        ${area(ar?"النص":"Text")}

        <div class="stats">
          <div class="stat">
            <span>${ar?"الكلمات":"Words"}</span>
            <b id="words">0</b>
          </div>

          <div class="stat">
            <span>${ar?"الحروف":"Characters"}</span>
            <b id="chars">0</b>
          </div>

          <div class="stat">
            <span>${ar?"الدقائق":"Minutes"}</span>
            <b id="mins">0</b>
          </div>
        </div>
      </div>
    `;
  }

  if(id==="case-converter"){
    return `
      <div class="tool-form">
        ${area(ar?"النص":"Text")}

        <div class="actions">
          <button class="small-btn" data-act="upper">
            UPPERCASE
          </button>

          <button class="small-btn" data-act="lower">
            lowercase
          </button>

          <button class="small-btn" data-act="title">
            Title Case
          </button>
        </div>
      </div>
    `;
  }

  if(id==="text-cleaner"){
    return `
      <div class="tool-form">
        ${area(ar?"النص":"Text")}

        <button class="btn primary" id="clean">
          ${ar?"تنظيف النص":"Clean text"}
        </button>
      </div>
    `;
  }

  if(id==="json-formatter"){
    return `
      <div class="tool-form">
        ${area("JSON")}

        <div class="actions">
          <button class="btn primary" id="formatJson">
            ${ar?"تنسيق":"Format"}
          </button>

          <button class="small-btn" id="minJson">
            ${ar?"تصغير":"Minify"}
          </button>
        </div>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="base64"){
    return `
      <div class="tool-form">
        ${area(ar?"النص":"Text")}

        <div class="actions">
          <button class="btn primary" id="enc">
            Encode
          </button>

          <button class="small-btn" id="dec">
            Decode
          </button>
        </div>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="url-encoder"){
    return `
      <div class="tool-form">
        ${area(ar?"النص/الرابط":"Text / URL")}

        <div class="actions">
          <button class="btn primary" id="enc">
            Encode
          </button>

          <button class="small-btn" id="dec">
            Decode
          </button>
        </div>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="color-converter"){
    return `
      <div class="tool-form">
        ${field("HEX","text","hex","#5b5ce2")}

        <div class="tool-row">
          ${field("R","number","r",91)}
          ${field("G","number","g",92)}
        </div>

        ${field("B","number","b",226)}

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="password"){
    return `
      <div class="tool-form">
        ${field(
          ar?"الطول":"Length",
          "number",
          "len",
          18
        )}

        <label>
          <input id="symbols" type="checkbox" checked>
          ${ar?"رموز خاصة":"Symbols"}
        </label>

        <label>
          <input id="numbers" type="checkbox" checked>
          ${ar?"أرقام":"Numbers"}
        </label>

        <button class="btn primary" id="gen">
          ${ar?"توليد":"Generate"}
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="hash"){
    return `
      <div class="tool-form">
        ${area(ar?"النص":"Text")}

        <button class="btn primary" id="hashBtn">
          SHA-256
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="percentage"){
    return `
      <div class="tool-form">
        ${field(ar?"القيمة":"Value","number","a",100)}

        ${field(ar?"النسبة %":"Percent","number","b",15)}

        <button class="btn primary" id="calc">
          Calculate
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="bmi"){
    return `
      <div class="tool-form">
        ${field(ar?"الوزن (kg)":"Weight (kg)","number","w",75)}

        ${field(ar?"الطول (cm)":"Height (cm)","number","h",175)}

        <button class="btn primary" id="calc">
          Calculate
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="unit"){
    return `
      <div class="tool-form">
        ${field(ar?"القيمة":"Value","number","v",10)}

        <select id="unitType">
          <option value="km">km → mi</option>
          <option value="mi">mi → km</option>
          <option value="kg">kg → lb</option>
          <option value="lb">lb → kg</option>
          <option value="c">°C → °F</option>
          <option value="f">°F → °C</option>
        </select>

        <button class="btn primary" id="calc">
          Convert
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="timestamp"){
    return `
      <div class="tool-form">
        ${field(
          ar
            ?"Unix timestamp (اتركه فارغًا للتاريخ الحالي)"
            :"Unix timestamp (blank = now)",
          "number",
          "ts"
        )}

        <button class="btn primary" id="toDate">
          ${ar?"تحويل إلى تاريخ":"To date"}
        </button>

        <div class="result" id="result"></div>

        <button class="small-btn" id="nowTs">
          ${ar?"الآن":"Current timestamp"}
        </button>
      </div>
    `;
  }

  if(id==="image-data"){
    return `
      <div class="tool-form">
        <input id="file" type="file" accept="image/*">
        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="lorem"){
    return `
      <div class="tool-form">
        ${field(ar?"عدد الفقرات":"Paragraphs","number","n",3)}

        <button class="btn primary" id="gen">
          Generate
        </button>

        <div class="result" id="result"></div>
      </div>
    `;
  }

  if(id==="stopwatch"){
    return `
      <div class="tool-form">
        <div class="result" id="clock">
          00:00.000
        </div>

        <div class="actions">
          <button class="btn primary" id="start">
            Start
          </button>

          <button class="small-btn" id="stop">
            Stop
          </button>

          <button class="small-btn" id="reset">
            Reset
          </button>
        </div>
      </div>
    `;
  }

  return "";
}

function wireTool(id){
  const input=$("#input");
  const res=$("#result");

  if(id==="word-counter"){
    const go=()=>{
      let s=input.value;

      let words=s.trim()
        ?s.trim().split(/\s+/).length
        :0;

      $("#words").textContent=words;
      $("#chars").textContent=s.length;
      $("#mins").textContent=(words/200).toFixed(1);
    };

    input.oninput=go;
  }

  if(id==="case-converter"){
    $$("[data-act]").forEach(b=>{
      b.onclick=()=>{
        if(b.dataset.act==="upper"){
          input.value=input.value.toUpperCase();
        }

        if(b.dataset.act==="lower"){
          input.value=input.value.toLowerCase();
        }

        if(b.dataset.act==="title"){
          input.value=input.value
            .toLowerCase()
            .replace(/\b\w/g,c=>c.toUpperCase());
        }
      };
    });
  }

  if(id==="text-cleaner"){
    $("#clean").onclick=()=>{
      input.value=input.value
        .split("\n")
        .map(x=>x.trim().replace(/\s+/g," "))
        .filter(Boolean)
        .join("\n");
    };
  }

  if(id==="json-formatter"){
    const run=space=>{
      try{
        res.textContent=JSON.stringify(
          JSON.parse(input.value),
          null,
          space
        );
      }catch(e){
        res.textContent=
          (state.lang==="ar"?"خطأ: ":"Error: ")+e.message;
      }
    };

    $("#formatJson").onclick=()=>run(2);
    $("#minJson").onclick=()=>run(0);
  }

  if(id==="base64"){
    $("#enc").onclick=()=>{
      try{
        res.textContent=btoa(
          unescape(
            encodeURIComponent(input.value)
          )
        );
      }catch(e){
        res.textContent="Encoding error";
      }
    };

    $("#dec").onclick=()=>{
      try{
        res.textContent=decodeURIComponent(
          escape(
            atob(input.value)
          )
        );
      }catch(e){
        res.textContent="Invalid Base64";
      }
    };
  }

  if(id==="url-encoder"){
    $("#enc").onclick=()=>{
      res.textContent=encodeURIComponent(input.value);
    };

    $("#dec").onclick=()=>{
      try{
        res.textContent=decodeURIComponent(input.value);
      }catch(e){
        res.textContent="Invalid URL encoding";
      }
    };
  }

  if(id==="color-converter"){
    const update=()=>{
      let r=+$("#r").value;
      let g=+$("#g").value;
      let b=+$("#b").value;

      res.innerHTML=
        `RGB(${r}, ${g}, ${b})<br>`+
        `HEX #${
          [r,g,b]
            .map(x=>
              Math.max(
                0,
                Math.min(255,x)
              )
              .toString(16)
              .padStart(2,"0")
            )
            .join("")
        }`;

      res.style.borderColor=`rgb(${r},${g},${b})`;
    };

    ["r","g","b","hex"].forEach(id=>{
      const el=$("#"+id);

      if(el){
        el.oninput=update;
      }
    });

    update();
  }

  if(id==="password"){
    $("#gen").onclick=()=>{
      let chars=
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

      let out="";

      if($("#numbers").checked){
        chars+="0123456789";
      }

      if($("#symbols").checked){
        chars+="!@#$%^&*()-_=+[]{}";
      }

      const length=Math.max(
        4,
        Math.min(128,+$("#len").value||18)
      );

      for(let i=0;i<length;i++){
        out+=chars[
          Math.floor(
            Math.random()*chars.length
          )
        ];
      }

      res.textContent=out;
    };
  }

  if(id==="hash"){
    $("#hashBtn").onclick=async()=>{
      const data=new TextEncoder().encode(input.value);

      const buf=await crypto.subtle.digest(
        "SHA-256",
        data
      );

      res.textContent=[
        ...new Uint8Array(buf)
      ]
      .map(b=>b.toString(16).padStart(2,"0"))
      .join("");
    };
  }

  if(["percentage","bmi","unit"].includes(id)){
    $("#calc").onclick=()=>{
      if(id==="percentage"){
        const a=+$("#a").value;
        const b=+$("#b").value;

        res.textContent=
          `${(a*b/100).toFixed(2)}\n`+
          `${state.lang==="ar"
            ?"القيمة بعد الإضافة"
            :"After increase"}: `+
          `${(a*(1+b/100)).toFixed(2)}`;
      }

      if(id==="bmi"){
        const weight=+$("#w").value;
        const height=+$("#h").value;

        const v=
          weight/
          (height/100)**2;

        res.textContent=
          `BMI: ${v.toFixed(1)}`;
      }

      if(id==="unit"){
        const v=+$("#v").value;
        const u=$("#unitType").value;

        const m={
          km:v*.621371,
          mi:v*1.609344,
          kg:v*2.20462,
          lb:v*.453592,
          c:v*9/5+32,
          f:(v-32)*5/9
        };

        res.textContent=m[u].toFixed(4);
      }
    };
  }

  if(id==="timestamp"){
    $("#toDate").onclick=()=>{
      let n=$("#ts").value
        ?+$("#ts").value
        :Math.floor(Date.now()/1000);

      res.textContent=
        new Date(
          n*1000
        ).toLocaleString(
          state.lang==="ar"
            ?"ar-SA"
            :"en-US"
        );
    };

    $("#nowTs").onclick=()=>{
      $("#ts").value=
        Math.floor(Date.now()/1000);

      $("#toDate").click();
    };
  }

  if(id==="image-data"){
    $("#file").onchange=e=>{
      let f=e.target.files[0];

      if(!f) return;

      let r=new FileReader();

      r.onload=()=>{
        res.textContent=r.result;
      };

      r.readAsDataURL(f);
    };
  }

  if(id==="lorem"){
    $("#gen").onclick=()=>{
      const p=
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer feugiat, nunc at tincidunt tincidunt, justo sem consequat massa, vitae luctus mi augue sed erat.";

      const count=Math.max(
        1,
        Math.min(
          20,
          +$("#n").value||3
        )
      );

      res.textContent=
        Array.from(
          {length:count},
          ()=>p
        ).join("\n\n");
    };
  }

  if(id==="stopwatch"){
    let start=0;
    let elapsed=0;
    let timer=null;

    const draw=()=>{
      let ms=
        elapsed+
        (timer?Date.now()-start:0);

      let m=Math.floor(ms/60000);
      let s=Math.floor(ms/1000)%60;
      let mm=ms%1000;

      $("#clock").textContent=
        `${String(m).padStart(2,"0")}:`+
        `${String(s).padStart(2,"0")}.`+
        `${String(mm).padStart(3,"0")}`;
    };

    $("#start").onclick=()=>{
      if(!timer){
        start=Date.now();
        timer=setInterval(draw,30);
      }
    };

    $("#stop").onclick=()=>{
      if(timer){
        elapsed+=Date.now()-start;
        clearInterval(timer);
        timer=null;
        draw();
      }
    };

    $("#reset").onclick=()=>{
      elapsed=0;

      if(timer){
        start=Date.now();
      }

      draw();
    };

    draw();
  }
}

function apply(){
  document.documentElement.lang=state.lang;

  document.documentElement.dir=
    state.lang==="ar"
      ?"rtl"
      :"ltr";

  document.body.classList.toggle(
    "dark",
    state.theme==="dark"
  );

  const themeBtn=$("#themeBtn");

  if(themeBtn){
    themeBtn.textContent=
      state.theme==="dark"
        ?"☀"
        :"☾";
  }

  const langBtn=$("#langBtn");

  if(langBtn){
    langBtn.textContent=
      state.lang==="ar"
        ?"EN"
        :"AR";
  }

  /*
   * IMPORTANT:
   * Use innerHTML instead of textContent here.
   * This allows translations to contain safe presentation
   * markup such as <br> and <span>.
   */
  $$("[data-i18n]").forEach(e=>{
    const k=e.dataset.i18n;

    if(
      translations[k] &&
      translations[k][state.lang] !== undefined
    ){
      e.innerHTML=
        translations[k][state.lang];
    }
  });

  $$("[data-i18n-placeholder]").forEach(e=>{
    const key=e.dataset.i18nPlaceholder;

    if(
      translations[key] &&
      translations[key][state.lang] !== undefined
    ){
      e.placeholder=
        translations[key][state.lang];
    }
  });

  render();
}

const translations={
  navTools:{
    ar:"الأدوات",
    en:"Tools"
  },

  navFav:{
    ar:"المفضلة",
    en:"Favorites"
  },

  navAbout:{
    ar:"عن الموقع",
    en:"About"
  },

  eyebrow:{
    ar:"مجموعة أدوات ذكية • سريعة • مجانية",
    en:"SMART • FAST • FREE TOOLS"
  },

  heroTitle:{
    ar:"كل أدواتك اليومية،<br><span>في مكان واحد.</span>",
    en:"Your everyday tools,<br><span>all in one place.</span>"
  },

  heroText:{
    ar:"أدوات عملية للنصوص، المطورين، الصور، الحسابات والتحويلات — تعمل مباشرة في متصفحك بدون تعقيد.",
    en:"Practical tools for text, developers, images, calculations and conversions — right in your browser."
  },

  browseTools:{
    ar:"استكشف الأدوات",
    en:"Explore tools"
  },

  install:{
    ar:"تثبيت التطبيق",
    en:"Install app"
  },

  library:{
    ar:"LIBRARY",
    en:"LIBRARY"
  },

  toolLibrary:{
    ar:"مكتبة الأدوات",
    en:"Tool library"
  },

  search:{
    ar:"ابحث عن أداة...",
    en:"Search tools..."
  },

  favorites:{
    ar:"المفضلة",
    en:"Favorites"
  },

  noFav:{
    ar:"اضغط ⭐ على أي أداة لتظهر هنا.",
    en:"Press ⭐ on any tool to show it here."
  },

  aboutTitle:{
    ar:"مصمم للإنجاز، وليس للتعقيد.",
    en:"Built for getting things done."
  },

  aboutText:{
    ar:"ToolBox Pro يركز على أدوات صغيرة تؤدي مهمة واضحة بسرعة. معظم المعالجة تتم محليًا داخل المتصفح، مع واجهة نظيفة وحفظ للمفضلة والإعدادات.",
    en:"ToolBox Pro focuses on small tools that do one clear job quickly. Most processing happens locally in your browser."
  },

  footer:{
    ar:"صُنع للأعمال اليومية السريعة.",
    en:"Made for fast everyday work."
  }
};

const themeBtn=$("#themeBtn");

if(themeBtn){
  themeBtn.onclick=()=>{
    state.theme=
      state.theme==="dark"
        ?"light"
        :"dark";

    localStorage.tbTheme=state.theme;

    apply();
  };
}

const langBtn=$("#langBtn");

if(langBtn){
  langBtn.onclick=()=>{
    state.lang=
      state.lang==="ar"
        ?"en"
        :"ar";

    localStorage.tbLang=state.lang;

    apply();
  };
}

const search=$("#search");

if(search){
  search.oninput=render;
}

$$("[data-close]").forEach(x=>{
  x.onclick=closeModal;
});

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    closeModal();
  }
});

let deferredPrompt;

window.addEventListener(
  "beforeinstallprompt",
  e=>{
    e.preventDefault();

    deferredPrompt=e;

    const installBtn=$("#installBtn");

    if(installBtn){
      installBtn.hidden=false;
    }
  }
);

const installBtn=$("#installBtn");

if(installBtn){
  installBtn.onclick=async()=>{
    if(deferredPrompt){
      deferredPrompt.prompt();
      deferredPrompt=null;
    }
  };
}

if("serviceWorker" in navigator){
  navigator.serviceWorker
    .register("sw.js")
    .catch(()=>{});
}

apply();