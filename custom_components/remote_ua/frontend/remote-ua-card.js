var Jt=Object.defineProperty;var Gt=Object.getOwnPropertyDescriptor;var l=(r,e,t,i)=>{for(var s=i>1?void 0:i?Gt(e,t):e,n=r.length-1,a;n>=0;n--)(a=r[n])&&(s=(i?a(e,t,s):a(s))||s);return i&&s&&Jt(e,t,s),s};var at=globalThis,ot=at.ShadowRoot&&(at.ShadyCSS===void 0||at.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,mt=Symbol(),At=new WeakMap,Z=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==mt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(ot&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=At.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&At.set(t,e))}return e}toString(){return this.cssText}},Rt=r=>new Z(typeof r=="string"?r:r+"",void 0,mt),vt=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((i,s,n)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new Z(t,r,mt)},Ct=(r,e)=>{if(ot)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=at.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,r.appendChild(i)}},gt=ot?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Rt(t)})(r):r;var{is:Zt,defineProperty:Qt,getOwnPropertyDescriptor:Xt,getOwnPropertyNames:Ut,getOwnPropertySymbols:te,getPrototypeOf:ee}=Object,dt=globalThis,It=dt.trustedTypes,ie=It?It.emptyScript:"",se=dt.reactiveElementPolyfillSupport,Q=(r,e)=>r,X={toAttribute(r,e){switch(e){case Boolean:r=r?ie:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},ct=(r,e)=>!Zt(r,e),Mt={attribute:!0,type:String,converter:X,reflect:!1,useDefault:!1,hasChanged:ct};Symbol.metadata??=Symbol("metadata"),dt.litPropertyMetadata??=new WeakMap;var C=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Mt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Qt(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:n}=Xt(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let h=s?.call(this);n?.call(this,a),this.requestUpdate(e,h,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Mt}static _$Ei(){if(this.hasOwnProperty(Q("elementProperties")))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(Q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Q("properties"))){let t=this.properties,i=[...Ut(t),...te(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(gt(s))}else e!==void 0&&t.push(gt(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ct(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:X).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:X;this._$Em=s;let h=a.fromAttribute(t,n.type);this[s]=h??this._$Ej?.get(s)??h,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){let a=this.constructor;if(s===!1&&(n=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??ct)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),n!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:a}=n,h=this[s];a!==!0||this._$AL.has(s)||h===void 0||this.C(s,void 0,n,h)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};C.elementStyles=[],C.shadowRootOptions={mode:"open"},C[Q("elementProperties")]=new Map,C[Q("finalized")]=new Map,se?.({ReactiveElement:C}),(dt.reactiveElementVersions??=[]).push("2.1.2");var xt=globalThis,Pt=r=>r,lt=xt.trustedTypes,Lt=lt?lt.createPolicy("lit-html",{createHTML:r=>r}):void 0,Bt="$lit$",O=`lit$${Math.random().toFixed(9).slice(2)}$`,Dt="?"+O,re=`<${Dt}>`,q=document,tt=()=>q.createComment(""),et=r=>r===null||typeof r!="object"&&typeof r!="function",kt=Array.isArray,ne=r=>kt(r)||typeof r?.[Symbol.iterator]=="function",bt=`[ 	
\f\r]`,U=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ht=/-->/g,zt=/>/g,D=RegExp(`>|${bt}(?:([^\\s"'>=/]+)(${bt}*=${bt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ot=/'/g,Nt=/"/g,jt=/^(?:script|style|textarea|title)$/i,St=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),d=St(1),Ce=St(2),Ie=St(3),F=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Vt=new WeakMap,j=q.createTreeWalker(q,129);function qt(r,e){if(!kt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Lt!==void 0?Lt.createHTML(e):e}var ae=(r,e)=>{let t=r.length-1,i=[],s,n=e===2?"<svg>":e===3?"<math>":"",a=U;for(let h=0;h<t;h++){let c=r[h],m,f,g=-1,R=0;for(;R<c.length&&(a.lastIndex=R,f=a.exec(c),f!==null);)R=a.lastIndex,a===U?f[1]==="!--"?a=Ht:f[1]!==void 0?a=zt:f[2]!==void 0?(jt.test(f[2])&&(s=RegExp("</"+f[2],"g")),a=D):f[3]!==void 0&&(a=D):a===D?f[0]===">"?(a=s??U,g=-1):f[1]===void 0?g=-2:(g=a.lastIndex-f[2].length,m=f[1],a=f[3]===void 0?D:f[3]==='"'?Nt:Ot):a===Nt||a===Ot?a=D:a===Ht||a===zt?a=U:(a=D,s=void 0);let z=a===D&&r[h+1].startsWith("/>")?" ":"";n+=a===U?c+re:g>=0?(i.push(m),c.slice(0,g)+Bt+c.slice(g)+O+z):c+O+(g===-2?h:z)}return[qt(r,n+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},it=class r{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,a=0,h=e.length-1,c=this.parts,[m,f]=ae(e,t);if(this.el=r.createElement(m,i),j.currentNode=this.el.content,t===2||t===3){let g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(s=j.nextNode())!==null&&c.length<h;){if(s.nodeType===1){if(s.hasAttributes())for(let g of s.getAttributeNames())if(g.endsWith(Bt)){let R=f[a++],z=s.getAttribute(g).split(O),nt=/([.?@])?(.*)/.exec(R);c.push({type:1,index:n,name:nt[2],strings:z,ctor:nt[1]==="."?ft:nt[1]==="?"?yt:nt[1]==="@"?wt:J}),s.removeAttribute(g)}else g.startsWith(O)&&(c.push({type:6,index:n}),s.removeAttribute(g));if(jt.test(s.tagName)){let g=s.textContent.split(O),R=g.length-1;if(R>0){s.textContent=lt?lt.emptyScript:"";for(let z=0;z<R;z++)s.append(g[z],tt()),j.nextNode(),c.push({type:2,index:++n});s.append(g[R],tt())}}}else if(s.nodeType===8)if(s.data===Dt)c.push({type:2,index:n});else{let g=-1;for(;(g=s.data.indexOf(O,g+1))!==-1;)c.push({type:7,index:n}),g+=O.length-1}n++}}static createElement(e,t){let i=q.createElement("template");return i.innerHTML=e,i}};function Y(r,e,t=r,i){if(e===F)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,n=et(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=Y(r,s._$AS(r,e.values),s,i)),e}var $t=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??q).importNode(t,!0);j.currentNode=s;let n=j.nextNode(),a=0,h=0,c=i[0];for(;c!==void 0;){if(a===c.index){let m;c.type===2?m=new st(n,n.nextSibling,this,e):c.type===1?m=new c.ctor(n,c.name,c.strings,this,e):c.type===6&&(m=new _t(n,this,e)),this._$AV.push(m),c=i[++h]}a!==c?.index&&(n=j.nextNode(),a++)}return j.currentNode=q,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},st=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Y(this,e,t),et(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==F&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ne(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==u&&et(this._$AH)?this._$AA.nextSibling.data=e:this.T(q.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=it.createElement(qt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new $t(s,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(e){let t=Vt.get(e.strings);return t===void 0&&Vt.set(e.strings,t=new it(e)),t}k(e){kt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let n of e)s===t.length?t.push(i=new r(this.O(tt()),this.O(tt()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=Pt(e).nextSibling;Pt(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=u}_$AI(e,t=this,i,s){let n=this.strings,a=!1;if(n===void 0)e=Y(this,e,t,0),a=!et(e)||e!==this._$AH&&e!==F,a&&(this._$AH=e);else{let h=e,c,m;for(e=n[0],c=0;c<n.length-1;c++)m=Y(this,h[i+c],t,c),m===F&&(m=this._$AH[c]),a||=!et(m)||m!==this._$AH[c],m===u?e=u:e!==u&&(e+=(m??"")+n[c+1]),this._$AH[c]=m}a&&!s&&this.j(e)}j(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},ft=class extends J{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===u?void 0:e}},yt=class extends J{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},wt=class extends J{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=Y(this,e,t,0)??u)===F)return;let i=this._$AH,s=e===u&&i!==u||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==u&&(i===u||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},_t=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Y(this,e)}};var oe=xt.litHtmlPolyfillSupport;oe?.(it,st),(xt.litHtmlVersions??=[]).push("3.3.3");var Ft=(r,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let n=t?.renderBefore??null;i._$litPart$=s=new st(e.insertBefore(tt(),n),n,void 0,t??{})}return s._$AI(r),s};var Et=globalThis,w=class extends C{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ft(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return F}};w._$litElement$=!0,w.finalized=!0,Et.litElementHydrateSupport?.({LitElement:w});var de=Et.litElementPolyfillSupport;de?.({LitElement:w});(Et.litElementVersions??=[]).push("4.2.2");var _=r=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(r,e)}):customElements.define(r,e)};var ce={attribute:!0,type:String,converter:X,reflect:!1,hasChanged:ct},le=(r=ce,e,t)=>{let{kind:i,metadata:s}=t,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),i==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(t.name,r),i==="accessor"){let{name:a}=t;return{set(h){let c=e.get.call(this);e.set.call(this,h),this.requestUpdate(a,c,r,!0,h)},init(h){return h!==void 0&&this.C(a,void 0,r,h),h}}}if(i==="setter"){let{name:a}=t;return function(h){let c=this[a];e.call(this,h),this.requestUpdate(a,c,r,!0,h)}}throw Error("Unsupported decorator location: "+i)};function v(r){return(e,t)=>typeof t=="object"?le(r,e,t):((i,s,n)=>{let a=s.hasOwnProperty(n);return s.constructor.createProperty(n,i),a?Object.getOwnPropertyDescriptor(s,n):void 0})(r,e,t)}function p(r){return v({...r,state:!0,attribute:!1})}var pt="remote_ua",ht=class{constructor(e){this.hass=e;this.overview=()=>this.ws("overview");this.room=e=>this.ws("room",{area_id:e});this.suggestions=e=>this.ws("suggestions",{area_id:e});this.transmitters=()=>this.ws("transmitters");this.updateUser=e=>this.ws("user/update",e);this.chooseTemplate=(e,t)=>this.ws("layout/choose",{area_id:e,template_id:t});this.saveLayout=(e,t)=>this.ws("layout/save",{area_id:e,layout:t});this.saveTemplate=e=>this.ws("template/save",e);this.deleteTemplate=e=>this.ws("template/delete",{template_id:e});this.updateRoom=(e,t)=>this.ws("room/update",{area_id:e,...t});this.createDevice=(e,t)=>this.ws("device/create",{area_id:e,...t});this.updateDevice=(e,t)=>this.ws("device/update",{device_id:e,...t});this.deleteDevice=e=>this.ws("device/delete",{device_id:e});this.send=(e,t,i=!1)=>this.ws("send",{device_id:e,command:t,confirm:i});this.runAction=(e,t)=>this.ws("action/run",{area_id:e,action_id:t});this.pasteCode=(e,t,i,s="auto")=>this.ws("code/paste",{device_id:e,command:t,code:i,format:s});this.storeCode=(e,t,i)=>this.ws("code/store",{device_id:e,command:t,code:i});this.clearCode=(e,t)=>this.ws("code/clear",{device_id:e,command:t});this.learnBroadlink=(e,t)=>this.ws("learn/broadlink",{device_id:e,command:t});this.search=(e,t)=>this.ws("library/search",{query:e,category:t});this.importLibrary=e=>this.ws("library/import",e);this.identify=(e,t,i,s)=>this.ws("identify",{area_id:e,codes:t,brand:i,category:s});this.bind=(e,t,i=!1)=>this.ws("bind",{device_id:e,set_id:t,overwrite:i});this.sendCandidate=(e,t,i="power")=>this.ws("candidate/send",{device_id:e,set_id:t,command:i});this.migratePreview=e=>this.ws("migrate/preview",e);this.migrateRun=e=>this.ws("migrate/run",e)}setHass(e){this.hass=e}ws(e,t={}){return this.hass.callWS({type:`${pt}/${e}`,...t})}capture(e,t,i){return this.hass.connection.subscribeMessage(i,{type:`${pt}/capture`,area_id:e,receivers:t})}train(e,t){return this.hass.connection.subscribeMessage(t,{type:`${pt}/train`,...e})}subscribe(e){return this.hass.connection.subscribeMessage(e,{type:`${pt}/subscribe`})}};var N=vt`
  :host {
    --ua-gap: 10px;
    --ua-radius: 16px;
    --ua-btn-bg: var(--secondary-background-color, #f2f2f2);
    --ua-btn-fg: var(--primary-text-color, #212121);
    --ua-accent: var(--primary-color, #03a9f4);
    --ua-muted: var(--secondary-text-color, #727272);
    --ua-ok: var(--success-color, #43a047);
    --ua-warn: var(--error-color, #db4437);
    display: block;
  }
  ha-card {
    padding: 12px 12px 16px;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .rooms {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    flex: 1;
    scrollbar-width: none;
  }
  .rooms::-webkit-scrollbar { display: none; }
  .chip {
    border: 1px solid var(--divider-color, #ddd);
    background: transparent;
    color: var(--ua-btn-fg);
    border-radius: 999px;
    padding: 6px 12px;
    font: inherit;
    font-size: 14px;
    white-space: nowrap;
    cursor: pointer;
  }
  .chip.on {
    background: var(--ua-accent);
    border-color: var(--ua-accent);
    color: var(--text-primary-color, #fff);
  }
  .chip.dim { opacity: 0.6; }
  .icon-btn {
    border: none;
    background: transparent;
    color: var(--ua-btn-fg);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex: none;
  }
  .icon-btn.on { background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .tabs {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--divider-color, #ddd);
    margin-bottom: 12px;
    overflow-x: auto;
  }
  .tab {
    border: none;
    background: none;
    font: inherit;
    font-size: 14px;
    padding: 8px 12px;
    color: var(--ua-muted);
    border-bottom: 2px solid transparent;
    cursor: pointer;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .tab.on { color: var(--ua-accent); border-bottom-color: var(--ua-accent); }
  .section { margin-bottom: 14px; }
  .section-title {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ua-muted);
    margin: 0 4px 6px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--ua-gap);
  }
  .grid.four { grid-template-columns: repeat(4, 1fr); }
  .grid.two { grid-template-columns: repeat(2, 1fr); flex: 1; align-content: start; }
  .btn {
    position: relative;
    border: none;
    background: var(--ua-btn-bg);
    color: var(--ua-btn-fg);
    border-radius: var(--ua-radius);
    min-height: 56px;
    padding: 6px;
    font: inherit;
    font-size: 13px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    transition: transform 0.06s ease, background 0.2s ease;
  }
  .btn:active, .btn.pressed { transform: scale(0.95); background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .btn.wide { grid-column: span 2; }
  .btn.missing { opacity: 0.35; filter: grayscale(1); cursor: default; }
  .btn.learnable { opacity: 1; filter: none; outline: 2px dashed var(--ua-warn); outline-offset: -2px; cursor: pointer; }
  .btn.power { color: var(--ua-warn); }
  .btn .num { font-size: 22px; font-weight: 500; }
  .btn.flash { animation: flash 0.8s ease-out; }
  @keyframes flash {
    0% { box-shadow: 0 0 0 0 rgba(67, 160, 71, 0.9); }
    60% { box-shadow: 0 0 14px 6px rgba(67, 160, 71, 0.7); }
    100% { box-shadow: 0 0 0 0 rgba(67, 160, 71, 0); }
  }
  .dpad {
    display: grid;
    grid-template-columns: repeat(3, 72px);
    grid-auto-rows: 72px;
    gap: 6px;
    justify-content: center;
  }
  .dpad .btn { min-height: 0; }
  .dpad .ok { border-radius: 50%; background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .dpad-extra { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--ua-gap); margin-top: var(--ua-gap); }
  .rockers { display: flex; gap: var(--ua-gap); }
  .rocker {
    flex: 0 0 calc((100% - 2 * var(--ua-gap)) / 3);
    display: flex;
    flex-direction: column;
    gap: 2px;
    background: var(--ua-btn-bg);
    border-radius: var(--ua-radius);
    overflow: hidden;
  }
  .rocker .btn { border-radius: 0; background: transparent; }
  .rocker .label { text-align: center; font-size: 11px; color: var(--ua-muted); }
  .empty { color: var(--ua-muted); padding: 24px 8px; text-align: center; }
  .banner {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(3, 169, 244, 0.12);
    border-radius: 12px;
    padding: 8px 12px;
    margin-bottom: 10px;
    font-size: 14px;
  }
  .banner .grow { flex: 1; }
  .toast {
    position: sticky;
    bottom: 0;
    margin-top: 8px;
    background: var(--primary-text-color, #222);
    color: var(--card-background-color, #fff);
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 13px;
  }
  /* edit panel */
  .panel { border-top: 1px solid var(--divider-color, #ddd); margin-top: 8px; padding-top: 10px; }
  .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; min-height: 40px; }
  .row .grow { flex: 1; min-width: 0; }
  .row .sub { font-size: 12px; color: var(--ua-muted); }
  .list { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; padding: 0 10px; margin-bottom: 12px; }
  .list .row + .row { border-top: 1px solid var(--divider-color, #eee); }
  .pill { font-size: 11px; border-radius: 999px; padding: 2px 8px; background: var(--ua-btn-bg); color: var(--ua-muted); white-space: nowrap; }
  .pill.ok { background: rgba(67, 160, 71, 0.15); color: var(--ua-ok); }
  .pill.warn { background: rgba(219, 68, 55, 0.12); color: var(--ua-warn); }
  .action {
    border: 1px solid var(--ua-accent);
    color: var(--ua-accent);
    background: transparent;
    border-radius: 10px;
    padding: 7px 12px;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
  }
  .action.primary { background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .action.danger { border-color: var(--ua-warn); color: var(--ua-warn); }
  .action[disabled] { opacity: 0.4; cursor: default; }
  .actions-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
  label.field { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--ua-muted); margin-bottom: 10px; }
  input, select, textarea {
    font: inherit;
    font-size: 14px;
    color: var(--primary-text-color, #222);
    background: var(--card-background-color, #fff);
    border: 1px solid var(--divider-color, #ccc);
    border-radius: 8px;
    padding: 8px;
    box-sizing: border-box;
    width: 100%;
  }
  textarea { min-height: 80px; font-family: monospace; font-size: 12px; }
  h3 { font-size: 15px; margin: 6px 0 8px; font-weight: 500; }
  .note { font-size: 13px; color: var(--ua-muted); margin: 4px 0 10px; }
  /* dialog */
  .scrim {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 10;
  }
  .dialog {
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color, #222);
    width: 100%;
    max-width: 480px;
    max-height: 88vh;
    overflow-y: auto;
    border-radius: 20px 20px 0 0;
    padding: 16px 16px 20px;
    box-sizing: border-box;
  }
  @media (min-width: 600px) {
    .scrim { align-items: center; }
    .dialog { border-radius: 20px; }
  }
  .dialog h2 { margin: 0 0 12px; font-size: 18px; font-weight: 500; }
  .big-prompt { font-size: 17px; text-align: center; padding: 20px 8px; }
  .pulse { width: 56px; height: 56px; margin: 0 auto 8px; border-radius: 50%; background: var(--ua-accent); animation: pulse 1.4s infinite; display: flex; align-items: center; justify-content: center; color: var(--text-primary-color, #fff); }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(3, 169, 244, 0.6); } 70% { box-shadow: 0 0 0 18px rgba(3, 169, 244, 0); } 100% { box-shadow: 0 0 0 0 rgba(3, 169, 244, 0); } }
  .match { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; padding: 10px; margin-bottom: 8px; }
  .match.best { border-color: var(--ua-ok); }
  .progress { height: 4px; background: var(--ua-btn-bg); border-radius: 2px; overflow: hidden; margin: 8px 0; }
  .progress > div { height: 100%; background: var(--ua-accent); }
`;var ue={"room.pick":"Room","room.empty":"Nothing is set up in this room yet.","room.empty_can_edit":"Nothing is set up in this room yet. Tap the pencil to add a device.","tab.room":"Room","edit.open":"Edit","edit.done":"Done","edit.layout":"Layout","edit.devices":"Devices","edit.room":"Room setup","edit.import":"Import","layout.template":"Layout","layout.following":"Following shared layout","layout.mine":"Your own layout","layout.hide":"Hide","layout.show":"Show","layout.up":"Move up","layout.down":"Move down","layout.save":"Save my layout","layout.save_template":"Save as template","layout.shared":"Share with everyone","layout.saved":"Saved. Only your remote changed.","layout.hidden":"hidden","device.add":"Add device","device.name":"Name","device.type":"Type","device.transmitter":"Sends through","device.fallback":"Fallback transmitter","device.none":"None","device.delete":"Remove device","device.codes":"Buttons","device.learned":"learned","device.missing":"missing","device.suggested":"Found in this room","device.bound_to":"Code set","codes.learn":"Learn","codes.paste":"Paste","codes.clear":"Clear","codes.guided":"Learn missing buttons","codes.library":"Find codes","codes.train":"Auto-train","codes.paste_hint":"Raw timings, Pronto hex or Broadlink base64","wizard.title":"Add a device","wizard.next":"Next","wizard.back":"Back","wizard.cancel":"Cancel","wizard.finish":"Finish","wizard.press_power":"Point your remote at {receiver} and press Power.","wizard.press_more":"Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.","wizard.no_receiver":"This room has no receiver we can listen on, so search the library by brand instead.","wizard.brand":"Brand or model","wizard.search":"Search","wizard.looks_like":"Looks like {name}, matched {matched} of {of}.","wizard.test":"Test power","wizard.did_it_work":"Did the device react?","wizard.yes_bind":"Yes, use these codes","wizard.no_next":"No, try the next one","wizard.skip_learn":"Skip and learn buttons myself","wizard.bound":"{count} buttons set from {name}. {missing} still need learning.","wizard.heard":"Heard by the room's receiver.","wizard.not_heard":"The room's receiver did not hear it.","learn.title":"Learn {device}","learn.press":"Press {button} on your remote.","learn.broadlink_press":"The Broadlink is listening. Press {button} on your remote now.","learn.captured":"Captured {label}","learn.skip":"Skip","learn.done":"All buttons are set.","learn.retry":"Try again","train.title":"Auto-train","train.from":"Send with","train.to":"Teach","train.start":"Start","train.learned":"learned","train.not_heard":"not heard","train.failed":"failed","roles.title":"Who does what","roles.auto":"Automatic","actions.title":"Room actions","actions.add":"Add action","actions.name":"Action name","actions.steps":"Steps","actions.add_command":"Press a button","actions.add_service":"Call an action","actions.add_delay":"Wait","perms.title":"Permissions in this room","perms.learn":"Learn codes","perms.edit":"Edit setup","perms.inherit":"Same as everywhere","perms.admins":"Admins only","perms.everyone":"Everyone","perms.selected":"Selected users","receivers.title":"Receivers","migrate.title":"Import the old remote","migrate.path":"Dashboard file (inside config)","migrate.state":"State helper","migrate.preview":"Preview","migrate.run":"Import into this room","migrate.learned":"{learned} of {total} buttons learned","migrate.done":"Imported. The old dashboard and helpers were not changed.","heard.banner":"New remote heard in {room} ({protocol}). Set it up?","heard.setup":"Set up","heard.dismiss":"Not now","error.generic":"Something went wrong: {msg}","error.not_allowed":"You don't have permission for that.",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete"};function o(r,e={}){let t=ue[r]??r;for(let[i,s]of Object.entries(e))t=t.replaceAll(`{${i}}`,String(s));return t}var Wt={power:"Power",input:"Input",home:"Home",menu:"Menu",up:"Up",down:"Down",left:"Left",right:"Right",ok:"OK",back:"Back",exit:"Exit",info:"Info",guide:"Guide",settings:"Settings",volume_up:"Vol +",volume_down:"Vol \u2212",mute:"Mute",channel_up:"Ch +",channel_down:"Ch \u2212",play_pause:"Play/Pause",stop:"Stop",rewind:"Rewind",fast_forward:"Forward",record:"Record",sound_mode:"Sound mode",bass_up:"Bass +",bass_down:"Bass \u2212",speed_up:"Faster",speed_down:"Slower",oscillate:"Oscillate",timer:"Timer",mode:"Mode",light:"Light",focus_in:"Focus +",focus_out:"Focus \u2212",keystone_up:"Keystone +",keystone_down:"Keystone \u2212",blank:"Blank"};function T(r){if(Wt[r])return Wt[r];let e=/^num_(\d)$/.exec(r);return e?e[1]:r.replace(/_/g," ").replace(/^\w/,t=>t.toUpperCase())}var pe={power:"Power",input:"Input",navigation:"Navigation",volume:"Volume",channels:"Channels",playback:"Playback",menu:"Menu",numbers:"Numbers",apps:"Apps",more:"More",actions:"Actions"},W=r=>pe[r]??r,he={tv:"TV",soundbar:"Soundbar",av_receiver:"AV receiver",streamer:"Streamer",projector:"Projector",fan:"Fan",generic:"Other"},V=r=>he[r]??r;function y(r){return d`<ha-icon .icon=${r}></ha-icon>`}function me(r){return r.action_id?`a:${r.action_id}`:`${r.device_id}:${r.command}`}function I(r,e,t="",i){let s=!r.action_id&&!r.available,n=["btn",t,r.wide?"wide":"",s?e.learnMode?"learnable":"missing":"",r.command==="power"?"power":"",e.flash===me(r)?"flash":""].join(" "),a=r.label||(r.command?T(r.command):""),h=r.command&&/^num_\d$/.test(r.command);return d`<button
    class=${n}
    title=${a}
    aria-label=${a}
    aria-disabled=${s&&!e.learnMode?"true":"false"}
    @pointerdown=${c=>e.press(r,c)}
    @pointerup=${()=>e.release(r)}
    @pointerleave=${()=>e.release(r)}
    @pointercancel=${()=>e.release(r)}
    @contextmenu=${c=>c.preventDefault()}
  >
    ${i??(h?d`<span class="num">${a}</span>`:d`${y(r.icon)}<span>${a}</span>`)}
  </button>`}function K(r,e){return r.find(t=>t.command===e)}function ve(r,e){let t=(s,n="")=>{let a=K(r.buttons,s);return a?I(a,e,n,y(a.icon)):d`<span></span>`},i=r.buttons.filter(s=>!["up","down","left","right","ok"].includes(s.command??""));return d`<div class="dpad">
      <span></span>${t("up")}<span></span>
      ${t("left")}${t("ok","ok")}${t("right")}
      <span></span>${t("down")}<span></span>
    </div>
    ${i.length?d`<div class="dpad-extra">${i.map(s=>I(s,e))}</div>`:u}`}function rt(r,e,t,i,s){let n=K(r.buttons,t),a=K(r.buttons,i);return!n&&!a?u:d`<div class="rocker">
    ${n?I(n,e,"",y(n.icon)):u}
    <div class="label">${s}</div>
    ${a?I(a,e,"",y(a.icon)):u}
  </div>`}var G={volume:["volume_up","volume_down","VOL"],channels:["channel_up","channel_down","CH"]};function Tt(r){let[e,t]=G[r.role??""]??["",""];return r.buttons.filter(i=>i.command!==e&&i.command!==t)}function ge(r,e){let[t,i,s]=G[r.role],n=Tt(r);return d`<div class="rockers">
    ${rt(r,e,t,i,s)}
    ${n.length?d`<div class="grid two">${n.map(a=>I(a,e))}</div>`:u}
  </div>`}function be(r,e,t){let i=[...Tt(r),...Tt(e)];return d`<div class="section" data-section="volume">
    <div class="rockers">
      ${rt(r,t,...G.volume)}
      <div class="grid two">${i.map(s=>I(s,t))}</div>
      ${rt(e,t,...G.channels)}
    </div>
  </div>`}var $e=new Set(["power","input","actions"]);function Kt(r,e){let t=[],i=[],s=()=>{i.length&&t.push(d`<div class="section" data-section="quick"><div class="grid">${i.map(a=>I(a,e))}</div></div>`),i=[]},n=new Set;for(let a of r){if(n.has(a.id))continue;let h=a.kind==="actions"?"actions":a.role??"";if(a.kind!=="device"&&$e.has(h)){i.push(...a.buttons);continue}if(s(),h==="volume"&&a.kind!=="device"){let c=r.find(m=>m.role==="channels"&&m.kind!=="device");if(c&&rt(a,e,...G.volume)!==u&&rt(c,e,...G.channels)!==u){n.add(c.id),t.push(be(a,c,e));continue}}t.push(ye(a,e))}return s(),t}function fe(r,e){return d`<div class="grid">
    ${["num_1","num_2","num_3","num_4","num_5","num_6","num_7","num_8","num_9","","num_0",""].map(i=>{let s=i?K(r.buttons,i):void 0;return s?I(s,e):d`<span></span>`})}
  </div>`}function ye(r,e,t=!0){let i=r.kind==="actions"?"actions":r.role,s=r.title||(i?W(i):""),n;return i==="navigation"&&K(r.buttons,"up")?n=ve(r,e):i==="volume"&&(K(r.buttons,"volume_up")||K(r.buttons,"volume_down"))||i==="channels"?n=ge(r,e):i==="numbers"?n=fe(r,e):n=d`<div class="grid">${r.buttons.map(a=>I(a,e))}</div>`,d`<div class="section" data-section=${r.id}>
    ${t&&s&&i!=="power"?d`<div class="section-title">${s}</div>`:u}
    ${n}
  </div>`}function H(r,e,t={}){r.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}function Yt(r){let e=r;return e?.code==="unauthorized"?o("error.not_allowed"):o("error.generic",{msg:e?.message??String(r)})}var S=class extends w{constructor(){super(...arguments);this.transmitters=[];this.error=""}static{this.styles=N}close(t=!1){H(this,"ua-dialog-closed",{changed:t})}receivers(){return this.room.setup?.receivers??[]}frame(t,i){return d`<div class="scrim" @click=${s=>s.target===s.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-label=${t}>
        <h2>${t}</h2>
        ${this.error?d`<div class="banner" style="background:rgba(219,68,55,.12)">${this.error}</div>`:u}
        ${i}
      </div>
    </div>`}async guard(t){this.error="";try{await t()}catch(i){this.error=Yt(i)}}};l([v({attribute:!1})],S.prototype,"api",2),l([v({attribute:!1})],S.prototype,"room",2),l([v({attribute:!1})],S.prototype,"transmitters",2),l([p()],S.prototype,"error",2);var $=class extends S{constructor(){super(...arguments);this.suggestions=[];this.step="basics";this.name="";this.type="tv";this.transmitter="";this.entityId=null;this.deviceId="";this.captured=[];this.candidates=[];this.matchIndex=0;this.tested=null;this.query="";this.busy=!1;this.result=""}connectedCallback(){super.connectedCallback();let t=this.emitters();this.transmitter=this.room.setup?.transmitters[0]??t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}emitters(){return this.transmitters.filter(t=>t.role==="emitter")}async createDevice(){await this.guard(async()=>{let t=this.transmitter.startsWith("infrared.")?"infrared":"broadlink",i=await this.api.createDevice(this.room.area_id,{name:this.name||V(this.type),device_type:this.type,backend:t,transmitter:this.transmitter||null,entity_id:this.entityId});this.deviceId=i.device_id,this.step="identify",H(this,"ua-changed"),await this.listen()})}async listen(){let t=this.receivers();t.length&&(this.unsub=await this.api.capture(this.room.area_id,t,i=>{let s=this.captured[this.captured.length-1];s&&JSON.stringify(s.identity)===JSON.stringify(i.code.identity)&&i.code.identity||(this.captured=[...this.captured,i.code])}))}async identify(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.identify(this.room.area_id,this.captured,this.query||null,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async search(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.search(this.query,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async test(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{this.tested=await this.api.sendCandidate(this.deviceId,t.id,"power")})}async bind(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{let i=await this.api.bind(this.deviceId,t.id);this.result=o("wizard.bound",{count:i.bound.length,name:t.name,missing:i.missing.length}),this.step="done",H(this,"ua-changed")})}renderBasics(){return d`
      ${this.suggestions.length?d`<div class="note">${o("device.suggested")}</div>
            <div class="actions-row">
              ${this.suggestions.map(t=>d`<button class="chip ${this.entityId===t.entity_id?"on":""}"
                  @click=${()=>{this.entityId=t.entity_id,this.name=t.name,this.type=t.type}}>${t.name}</button>`)}
            </div>`:u}
      <label class="field">${o("device.name")}
        <input .value=${this.name} placeholder=${V(this.type)} @input=${t=>this.name=t.target.value} />
      </label>
      <label class="field">${o("device.type")}
        <select @change=${t=>this.type=t.target.value}>
          ${["tv","soundbar","av_receiver","streamer","projector","fan","generic"].map(t=>d`<option value=${t} ?selected=${t===this.type}>${V(t)}</option>`)}
        </select>
      </label>
      <label class="field">${o("device.transmitter")}
        <select @change=${t=>this.transmitter=t.target.value}>
          ${this.emitters().map(t=>d`<option value=${t.entity_id} ?selected=${t.entity_id===this.transmitter}>
              ${t.name}${t.area_name?` (${t.area_name})`:""}</option>`)}
        </select>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("wizard.cancel")}</button>
        <button class="action primary" ?disabled=${!this.transmitter} @click=${this.createDevice}>${o("wizard.next")}</button>
      </div>`}renderIdentify(){let t=this.receivers(),i=this.transmitters.find(s=>s.entity_id===t[0])?.name??t[0];return d`
      ${t.length?d`<div class="big-prompt">
            <div class="pulse">${y("mdi:remote")}</div>
            ${this.captured.length?o("wizard.press_more",{count:this.captured.length}):o("wizard.press_power",{receiver:i})}
          </div>
          ${this.captured.map(s=>d`<div class="row"><span class="pill ok">${s.label??"raw"}</span></div>`)}`:d`<div class="note">${o("wizard.no_receiver")}</div>`}
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${s=>this.query=s.target.value} />
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>H(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("wizard.skip_learn")}</button>
        ${this.captured.length?d`<button class="action primary" ?disabled=${this.busy} @click=${this.identify}>${o("wizard.next")}</button>`:d`<button class="action primary" ?disabled=${this.busy||!this.query} @click=${this.search}>${o("wizard.search")}</button>`}
      </div>`}renderResults(){let t=this.candidates[this.matchIndex];return t?d`
      <div class="match best">
        <div><b>${t.matched!==void 0?o("wizard.looks_like",{name:t.name,matched:t.matched,of:t.of??0}):t.name}</b></div>
        <div class="sub note">${t.source} · ${t.licence}${t.buttons?` \xB7 ${t.buttons.length} buttons`:""}</div>
      </div>
      ${this.tested?d`<div class="note">${this.tested.heard===!0?o("wizard.heard"):this.tested.heard===!1?o("wizard.not_heard"):""}</div>
            <div class="big-prompt">${o("wizard.did_it_work")}</div>
            <div class="actions-row">
              <button class="action" @click=${()=>{this.matchIndex++,this.tested=null}}>${o("wizard.no_next")}</button>
              <button class="action primary" @click=${this.bind}>${o("wizard.yes_bind")}</button>
            </div>`:d`<div class="actions-row">
            <button class="action" @click=${()=>this.step="identify"}>${o("wizard.back")}</button>
            <button class="action" @click=${this.bind}>${o("wizard.yes_bind")}</button>
            <button class="action primary" @click=${this.test}>${o("wizard.test")}</button>
          </div>`}
      ${this.candidates.length>1?d`<div class="note">${this.matchIndex+1} / ${this.candidates.length}</div>`:u}`:d`<div class="note">No matching code sets.</div>
        <div class="actions-row">
          <button class="action" @click=${()=>this.step="identify"}>${o("wizard.back")}</button>
          <button class="action primary" @click=${()=>H(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>
        </div>`}render(){let t=this.step==="basics"?this.renderBasics():this.step==="identify"?this.renderIdentify():this.step==="results"?this.renderResults():d`<div class="big-prompt">${this.result}</div>
          <div class="actions-row">
            <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
            <button class="action primary" @click=${()=>H(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>
          </div>`;return this.frame(o("wizard.title"),t)}};l([v({attribute:!1})],$.prototype,"suggestions",2),l([p()],$.prototype,"step",2),l([p()],$.prototype,"name",2),l([p()],$.prototype,"type",2),l([p()],$.prototype,"transmitter",2),l([p()],$.prototype,"entityId",2),l([p()],$.prototype,"deviceId",2),l([p()],$.prototype,"captured",2),l([p()],$.prototype,"candidates",2),l([p()],$.prototype,"matchIndex",2),l([p()],$.prototype,"tested",2),l([p()],$.prototype,"query",2),l([p()],$.prototype,"busy",2),l([p()],$.prototype,"result",2),$=l([_("ua-add-device")],$);var M=class extends S{constructor(){super(...arguments);this.commands=[];this.index=0;this.status="waiting";this.lastLabel="";this.learning=!1}connectedCallback(){super.connectedCallback(),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}get usesBroadlink(){return(this.device.transmitter??"").startsWith("remote.")&&!this.receivers().length}get current(){return this.commands[this.index]}async start(){if(this.usesBroadlink){this.learnBroadlink();return}await this.guard(async()=>{this.unsub=await this.api.capture(this.room.area_id,this.receivers(),t=>{this.onCode(t.code)})})}async onCode(t){let i=this.current;!i||this.status==="captured"||await this.guard(async()=>{await this.api.storeCode(this.device.id,i,t),this.lastLabel=t.label??"raw code",this.status="captured",H(this,"ua-changed"),setTimeout(()=>this.advance(),700)})}async learnBroadlink(){let t=this.current;if(!(!t||this.learning)){this.learning=!0,this.status="waiting";try{await this.api.learnBroadlink(this.device.id,t),this.status="captured",this.lastLabel="Broadlink",H(this,"ua-changed"),this.learning=!1,setTimeout(()=>this.advance(),700)}catch(i){this.learning=!1,this.status="failed",this.error=Yt(i)}}}advance(){this.index++,this.status="waiting",this.error="",this.usesBroadlink&&this.current&&this.learnBroadlink()}render(){let t=this.current,i=this.commands.length?Math.round(this.index/this.commands.length*100):100,s=t?d`<div class="progress"><div style="width:${i}%"></div></div>
          <div class="big-prompt">
            <div class="pulse">${y("mdi:remote")}</div>
            ${this.status==="captured"?o("learn.captured",{label:this.lastLabel}):this.usesBroadlink?o("learn.broadlink_press",{button:T(t)}):o("learn.press",{button:T(t)})}
          </div>
          <div class="note" style="text-align:center">${this.index+1} / ${this.commands.length}</div>
          <div class="actions-row">
            <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
            ${this.status==="failed"?d`<button class="action primary" @click=${()=>{this.learnBroadlink()}}>${o("learn.retry")}</button>`:u}
            <button class="action" @click=${()=>this.advance()}>${o("learn.skip")}</button>
          </div>`:d`<div class="big-prompt">${o("learn.done")}</div>
          <div class="actions-row"><button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button></div>`;return this.frame(o("learn.title",{device:this.device.name}),s)}};l([v({attribute:!1})],M.prototype,"device",2),l([v({attribute:!1})],M.prototype,"commands",2),l([p()],M.prototype,"index",2),l([p()],M.prototype,"status",2),l([p()],M.prototype,"lastLabel",2),M=l([_("ua-learn")],M);var B=class extends S{constructor(){super(...arguments);this.command="";this.text="";this.name=""}render(){let t=!this.command;return this.frame(`${o("codes.paste")} \xB7 ${this.command?T(this.command):this.device.name}`,d`
      ${t?d`<label class="field">Button name<input .value=${this.name} @input=${i=>this.name=i.target.value} /></label>`:u}
      <label class="field">${o("codes.paste_hint")}
        <textarea .value=${this.text} @input=${i=>this.text=i.target.value}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text||t&&!this.name} @click=${()=>this.guard(async()=>{let i=this.command||this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_");await this.api.pasteCode(this.device.id,i,this.text),this.close(!0)})}>${o("save")}</button>
      </div>`)}};l([v({attribute:!1})],B.prototype,"device",2),l([v()],B.prototype,"command",2),l([p()],B.prototype,"text",2),l([p()],B.prototype,"name",2),B=l([_("ua-paste")],B);var P=class extends S{constructor(){super(...arguments);this.query="";this.results=[];this.busy=!1;this.importText=""}render(){return this.frame(`${o("codes.library")} \xB7 ${this.device.name}`,d`
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${t=>this.query=t.target.value}
          @keydown=${t=>t.key==="Enter"&&this.search()} />
      </label>
      <div class="actions-row">
        <button class="action primary" ?disabled=${this.busy} @click=${this.search}>${o("wizard.search")}</button>
      </div>
      <div class="list">
        ${this.results.map(t=>d`<div class="row">
            <div class="grow">${t.name}<div class="sub">${t.source} · ${V(t.category)} · ${t.licence}</div></div>
            <button class="action" @click=${()=>this.guard(async()=>{await this.api.sendCandidate(this.device.id,t.id,"power")})}>${o("wizard.test")}</button>
            <button class="action primary" @click=${()=>this.guard(async()=>{await this.api.bind(this.device.id,t.id),this.close(!0)})}>${o("wizard.yes_bind")}</button>
          </div>`)}
      </div>
      <details>
        <summary class="note">Import a Flipper .ir or HAIR wig file</summary>
        <textarea .value=${this.importText} @input=${t=>this.importText=t.target.value}></textarea>
        <div class="actions-row">
          <button class="action" ?disabled=${!this.importText} @click=${()=>this.guard(async()=>{let t=await this.api.importLibrary({text:this.importText,name:this.device.name,category:this.device.type});this.results=[t,...this.results],this.importText=""})}>Import</button>
        </div>
      </details>
      <div class="actions-row"><button class="action" @click=${()=>this.close()}>${o("close")}</button></div>`)}async search(){this.busy=!0,await this.guard(async()=>{this.results=await this.api.search(this.query,this.device.type)}),this.busy=!1}};l([v({attribute:!1})],P.prototype,"device",2),l([p()],P.prototype,"query",2),l([p()],P.prototype,"results",2),l([p()],P.prototype,"busy",2),l([p()],P.prototype,"importText",2),P=l([_("ua-library")],P);var L=class extends S{constructor(){super(...arguments);this.source="";this.target="";this.steps=[];this.running=!1}connectedCallback(){super.connectedCallback(),this.source=this.device.transmitter??"";let t=this.transmitters.filter(i=>i.role==="receiver");this.target=t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}async start(){let t=Object.keys(this.device.commands);this.steps=t.map(i=>({command:i,status:"waiting"})),this.running=!0,await this.guard(async()=>{this.unsub=await this.api.train({device_id:this.device.id,commands:t,source:this.source,target:this.target},i=>{i.type==="step"?this.steps=this.steps.map((s,n)=>n===i.index?{...s,status:String(i.status)}:s):i.type==="done"&&(this.running=!1,H(this,"ua-changed"))})})}render(){let t=(i,s,n)=>d`<select
      @change=${a=>n(a.target.value)}>
      ${this.transmitters.filter(i).map(a=>d`<option value=${a.entity_id} ?selected=${a.entity_id===s}>${a.name}</option>`)}
    </select>`;return this.frame(`${o("train.title")} \xB7 ${this.device.name}`,d`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${o("train.from")}${t(i=>i.role==="emitter",this.source,i=>this.source=i)}</label>
      <label class="field">${o("train.to")}${t(i=>i.role==="receiver"||i.kind==="broadlink",this.target,i=>this.target=i)}</label>
      <div class="list">
        ${this.steps.map(i=>d`<div class="row"><div class="grow">${T(i.command)}</div>
          <span class="pill ${i.status==="learned"?"ok":i.status==="waiting"||i.status==="running"?"":"warn"}">${o(`train.${i.status}`)===`train.${i.status}`?i.status:o(`train.${i.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
        <button class="action primary" ?disabled=${this.running||!this.source||!this.target} @click=${this.start}>${o("train.start")}</button>
      </div>`)}};l([v({attribute:!1})],L.prototype,"device",2),l([p()],L.prototype,"source",2),l([p()],L.prototype,"target",2),l([p()],L.prototype,"steps",2),l([p()],L.prototype,"running",2),L=l([_("ua-train")],L);function k(r,e,t={}){r.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}var we=["power","input","navigation","volume","channels","playback","menu","numbers","apps"],A=class extends w{constructor(){super(...arguments);this.transmitters=[];this.deviceCommands={};this.open=null}allCommands(t){let s=[...this.deviceCommands[t.type]??[]];for(let n of[...t.extra_commands,...Object.keys(t.commands)])s.includes(n)||s.push(n);return s}sourceLabel(t){return{broadlink_named:"Broadlink",migrated:"imported",library:"library",captured:"captured",pasted:"pasted",trained:"trained"}[t]??t}renderDevice(t){let i=this.room.permissions,s=this.allCommands(t),n=s.filter(c=>t.commands[c]).length,a=s.filter(c=>!t.commands[c]),h=this.open===t.id;return d`<div class="list">
      <div class="row" @click=${()=>this.open=h?null:t.id} style="cursor:pointer">
        <ha-icon .icon=${"mdi:"+{tv:"television",soundbar:"soundbar",av_receiver:"audio-video",streamer:"cast",projector:"projector",fan:"fan"}[t.type]||"mdi:remote"}></ha-icon>
        <div class="grow">${t.name}<div class="sub">${V(t.type)} · ${t.transmitter??o("device.none")}</div></div>
        <span class="pill ${a.length?"warn":"ok"}">${n}/${s.length}</span>
      </div>
      ${h?d`
          ${i.edit?d`<label class="field">${o("device.transmitter")}
                <select @change=${c=>this.updateDevice(t,{transmitter:c.target.value})}>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>d`<option value=${c.entity_id} ?selected=${c.entity_id===t.transmitter}>${c.name}</option>`)}
                </select></label>
              <label class="field">${o("device.fallback")}
                <select @change=${c=>this.updateDevice(t,{fallback_transmitter:c.target.value||null})}>
                  <option value="">${o("device.none")}</option>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>d`<option value=${c.entity_id} ?selected=${c.entity_id===t.fallback_transmitter}>${c.name}</option>`)}
                </select></label>`:u}
          ${t.code_set?d`<div class="note">${o("device.bound_to")}: ${t.code_set.name} (${t.code_set.licence})</div>`:u}
          ${i.learn?d`<div class="actions-row">
                <button class="action primary" ?disabled=${!a.length} @click=${()=>k(this,"ua-open-learn",{deviceId:t.id,commands:a})}>${o("codes.guided")} (${a.length})</button>
                <button class="action" @click=${()=>k(this,"ua-open-library",{deviceId:t.id})}>${o("codes.library")}</button>
                <button class="action" @click=${()=>k(this,"ua-open-train",{deviceId:t.id})}>${o("codes.train")}</button>
                <button class="action" @click=${()=>k(this,"ua-open-paste",{deviceId:t.id,command:""})}>+ ${o("codes.paste")}</button>
              </div>`:u}
          <div>
            ${s.map(c=>{let m=t.commands[c];return d`<div class="row">
                <div class="grow">${T(c)}<div class="sub">${m?`${this.sourceLabel(m.source)}${m.label?` \xB7 ${m.label}`:""}`:o("device.missing")}</div></div>
                ${i.learn?d`${t.transmitter?.startsWith("remote.")?d`<button class="action" @click=${()=>k(this,"ua-open-learn",{deviceId:t.id,commands:[c]})}>${o("codes.learn")}</button>`:u}
                    <button class="action" @click=${()=>k(this,"ua-open-paste",{deviceId:t.id,command:c})}>${o("codes.paste")}</button>
                    ${m?d`<button class="action danger" @click=${()=>this.clear(t,c)}>${o("codes.clear")}</button>`:u}`:u}
              </div>`})}
          </div>
          ${i.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(t)}>${o("device.delete")}</button></div>`:u}`:u}
    </div>`}async updateDevice(t,i){await this.api.updateDevice(t.id,i),k(this,"ua-changed")}async clear(t,i){await this.api.clearCode(t.id,i),k(this,"ua-changed")}async removeDevice(t){await this.api.deleteDevice(t.id),this.open=null,k(this,"ua-changed")}render(){let t=this.room.setup?.devices??[];return d`
      ${t.map(i=>this.renderDevice(i))}
      ${this.room.permissions.edit?d`<div class="actions-row"><button class="action primary" @click=${()=>k(this,"ua-open-add")}>+ ${o("device.add")}</button></div>`:u}`}};A.styles=N,l([v({attribute:!1})],A.prototype,"api",2),l([v({attribute:!1})],A.prototype,"room",2),l([v({attribute:!1})],A.prototype,"transmitters",2),l([v({attribute:!1})],A.prototype,"deviceCommands",2),l([p()],A.prototype,"open",2),A=l([_("ua-devices-panel")],A);var E=class extends w{constructor(){super(...arguments);this.transmitters=[];this.templates=[];this.actions=[];this.dirtyActions=!1}willUpdate(t){t.has("room")&&!this.dirtyActions&&(this.actions=structuredClone(this.room.actions??[]))}async save(t){await this.api.updateRoom(this.room.area_id,t),k(this,"ua-changed")}renderRoles(){let t=this.room.setup,i=t.devices;return d`<h3>${o("roles.title")}</h3>
      <div class="list">
        ${we.map(s=>d`<div class="row">
          <div class="grow">${W(s)}</div>
          <select style="max-width:55%" @change=${n=>this.save({roles:{...t.role_overrides,[s]:n.target.value||null}})}>
            <option value="" ?selected=${!t.role_overrides[s]}>${o("roles.auto")}${this.room.roles[s]?` (${i.find(n=>n.id===this.room.roles[s])?.name??"action"})`:""}</option>
            ${i.map(n=>d`<option value=${n.id} ?selected=${t.role_overrides[s]===n.id}>${n.name}</option>`)}
            ${s==="power"?this.room.actions.map(n=>d`<option value=${"action:"+n.id} ?selected=${t.role_overrides[s]==="action:"+n.id}>${n.name}</option>`):u}
          </select>
        </div>`)}
      </div>`}renderActions(){let t=this.room.setup.devices,i=s=>{this.actions=s,this.dirtyActions=!0};return d`<h3>${o("actions.title")}</h3>
      ${this.actions.map((s,n)=>d`<div class="list" style="padding:8px 10px">
        <label class="field">${o("actions.name")}<input .value=${s.name} @input=${a=>{s.name=a.target.value,i([...this.actions])}} /></label>
        ${s.steps.map((a,h)=>d`<div class="row">
          ${a.type==="command"?d`<select @change=${c=>{a.device_id=c.target.value,i([...this.actions])}}>
                  ${t.map(c=>d`<option value=${c.id} ?selected=${c.id===a.device_id}>${c.name}</option>`)}</select>
                <input .value=${a.command??""} placeholder="power" @input=${c=>{a.command=c.target.value,i([...this.actions])}} />`:a.type==="service"?d`<input .value=${a.service??""} placeholder="scene.turn_on" @input=${c=>{a.service=c.target.value,i([...this.actions])}} />
                  <input .value=${a.data?JSON.stringify(a.data):""} placeholder='{"entity_id": "scene.movie"}' @change=${c=>{try{a.data=JSON.parse(c.target.value||"{}"),i([...this.actions])}catch{}}} />`:d`<input type="number" .value=${String(a.ms??500)} @input=${c=>{a.ms=Number(c.target.value),i([...this.actions])}} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${o("delete")} @click=${()=>{s.steps.splice(h,1),i([...this.actions])}}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
        </div>`)}
        <div class="actions-row">
          <button class="action" @click=${()=>{s.steps.push({type:"command",device_id:t[0]?.id,command:"power"}),i([...this.actions])}}>${o("actions.add_command")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"service",service:"",data:{}}),i([...this.actions])}}>${o("actions.add_service")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"delay",ms:500}),i([...this.actions])}}>${o("actions.add_delay")}</button>
          <button class="action danger" @click=${()=>{this.actions.splice(n,1),i([...this.actions])}}>${o("delete")}</button>
        </div>
      </div>`)}
      <div class="actions-row">
        <button class="action" @click=${()=>i([...this.actions,{id:"",name:"All on",icon:"mdi:power",steps:[]}])}>+ ${o("actions.add")}</button>
        <button class="action primary" ?disabled=${!this.dirtyActions} @click=${async()=>{await this.save({actions:this.actions.map(s=>({...s,id:s.id||void 0}))}),this.dirtyActions=!1}}>${o("save")}</button>
      </div>`}renderReceivers(){let t=new Set(this.room.setup.receivers);return d`<h3>${o("receivers.title")}</h3>
      <div class="list">
        ${this.transmitters.filter(i=>i.role==="receiver").map(i=>d`<div class="row">
          <div class="grow">${i.name}<div class="sub">${i.area_name??""}</div></div>
          <input type="checkbox" style="width:auto" .checked=${t.has(i.entity_id)} @change=${s=>{let n=s.target.checked,a=[...t].filter(h=>h!==i.entity_id);n&&a.push(i.entity_id),this.save({receivers:a})}} />
        </div>`)}
      </div>`}renderPermissions(){let t=this.room.setup.room_permissions,i=s=>d`<div class="row">
      <div class="grow">${o(`perms.${s}`)}</div>
      <select style="max-width:55%" @change=${n=>this.save({permissions:{...t,[s]:{mode:n.target.value,users:t[s]?.users??[]}}})}>
        ${["inherit","admins","everyone","selected"].map(n=>d`<option value=${n} ?selected=${(t[s]?.mode??"inherit")===n}>${o(`perms.${n}`)}</option>`)}
      </select></div>`;return d`<h3>${o("perms.title")}</h3><div class="list">${i("learn")}${i("edit")}</div>`}render(){return!this.room.setup||!this.room.permissions.edit?d``:d`${this.renderRoles()}${this.renderActions()}${this.renderReceivers()}
      <h3>${o("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${t=>this.save({default_template:t.target.value||null})}>
          ${this.templates.filter(t=>t.owner===null).map(t=>d`<option value=${t.id} ?selected=${t.id===(this.room.setup.default_template??"builtin:full")}>${t.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin?this.renderPermissions():u}`}};E.styles=N,l([v({attribute:!1})],E.prototype,"api",2),l([v({attribute:!1})],E.prototype,"room",2),l([v({attribute:!1})],E.prototype,"transmitters",2),l([v({attribute:!1})],E.prototype,"templates",2),l([p()],E.prototype,"actions",2),l([p()],E.prototype,"dirtyActions",2),E=l([_("ua-room-panel")],E);var x=class extends w{constructor(){super(...arguments);this.path="www/tv_soundbar_remote_dashboard.yaml";this.stateEntity="input_text.ir_remote_state";this.yaml="";this.preview=null;this.message=""}data(){return this.yaml?{dashboard_yaml:this.yaml,state_entity:this.stateEntity}:{dashboard_path:this.path,state_entity:this.stateEntity}}render(){return d`<h3>${o("migrate.title")}</h3>
      <div class="note">Reads the old button-card dashboard and its learned-state helper. Nothing old is changed; codes stay in the Broadlink and are sent by name.</div>
      <label class="field">${o("migrate.path")}<input .value=${this.path} @input=${t=>this.path=t.target.value} /></label>
      <details><summary class="note">…or paste the dashboard YAML</summary>
        <textarea .value=${this.yaml} @input=${t=>this.yaml=t.target.value}></textarea>
      </details>
      <label class="field">${o("migrate.state")}<input .value=${this.stateEntity} @input=${t=>this.stateEntity=t.target.value} /></label>
      <div class="actions-row">
        <button class="action" @click=${async()=>{this.message="";try{this.preview=await this.api.migratePreview(this.data())}catch(t){this.message=t.message}}}>${o("migrate.preview")}</button>
        <button class="action primary" ?disabled=${!this.preview} @click=${async()=>{try{await this.api.migrateRun({...this.data(),area_id:this.room.area_id}),this.message=o("migrate.done"),k(this,"ua-changed")}catch(t){this.message=t.message}}}>${o("migrate.run")}</button>
      </div>
      ${this.message?d`<div class="note">${this.message}</div>`:u}
      ${this.preview?.devices.map(t=>d`<div class="list">
        <div class="row"><div class="grow"><b>${t.device}</b> · ${V(t.type)}<div class="sub">${t.remote_entity} · ${o("migrate.learned",{learned:t.commands.filter(i=>i.learned).length,total:t.commands.length})}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${t.commands.map(i=>d`<span class="pill ${i.learned?"ok":"warn"}">${T(i.command)}</span>`)}</div>
      </div>`)}`}};x.styles=N,l([v({attribute:!1})],x.prototype,"api",2),l([v({attribute:!1})],x.prototype,"room",2),l([p()],x.prototype,"path",2),l([p()],x.prototype,"stateEntity",2),l([p()],x.prototype,"yaml",2),l([p()],x.prototype,"preview",2),l([p()],x.prototype,"message",2),x=l([_("ua-import-panel")],x);var _e="0.1.0",xe=400,ke=300,b=class extends w{constructor(){super(...arguments);this.config={type:"custom:remote-ua-card"};this.tab="room";this.editing=!1;this.editTab="layout";this.learnMode=!1;this.dialog=null;this.transmitters=[];this.heard=null;this.toast="";this.flash=null;this.draft=null;this.templateName="";this.templateShared=!1;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()}}static getStubConfig(){return{}}setConfig(t){this.config={...t}}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:10}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.api&&this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),this.unsubEvents?.(),this.unsubEvents=void 0,this.stopRepeat()}willUpdate(t){t.has("hass")&&this.hass&&(this.api?this.api.setHass(this.hass):(this.api=new ht(this.hass),this.refresh(),this.subscribe()))}async subscribe(){if(!(!this.api||this.unsubEvents))try{this.unsubEvents=await this.api.subscribe(t=>{t.type==="changed"&&(!t.area_id||t.area_id===this.areaId)&&this.loadRoom(),t.type==="remote_heard"&&(this.heard=t)})}catch{}}async refresh(){if(!this.api)return;try{this.overview=await this.api.overview()}catch(n){this.showToast(n.message);return}let t=this.overview.rooms,s=this.config.room??this.areaId??this.overview.user.last_room??t.find(n=>n.configured)?.area_id??t[0]?.area_id;this.areaId=t.some(n=>n.area_id===s)?s:t[0]?.area_id,await this.loadRoom()}async loadRoom(){if(!this.api||!this.areaId)return;let t=await this.api.room(this.areaId);this.room=t,this.tab!=="room"&&!t.devices.some(i=>i.id===this.tab)&&(this.tab="room"),(t.permissions.edit||t.permissions.learn)&&!this.transmitters.length&&(this.transmitters=await this.api.transmitters()),!t.permissions.edit&&!t.permissions.learn&&(this.learnMode=!1)}async pickRoom(t){this.areaId=t,this.tab="room",this.draft=null,await this.api?.updateUser({last_room:t}),await this.loadRoom()}showToast(t){this.toast=t,window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast="",3500)}handlers(){return{learnMode:this.learnMode,flash:this.flash,press:(t,i)=>this.press(t,i),release:()=>this.stopRepeat()}}press(t,i){if(!this.api||!this.room)return;if(i.preventDefault(),t.action_id){this.api.runAction(this.room.area_id,t.action_id).catch(n=>this.showToast(n.message));return}if(!t.device_id||!t.command)return;if(this.learnMode){this.dialog={kind:"learn",deviceId:t.device_id,commands:[t.command]};return}if(!t.available)return;let s=()=>this.api.send(t.device_id,t.command).catch(n=>{this.stopRepeat(),this.showToast(n.message)});s(),navigator.vibrate?.(10),this.stopRepeat(),this.repeatTimer=window.setTimeout(()=>{this.repeatTimer=window.setInterval(()=>{s()},ke)},xe)}stopRepeat(){this.repeatTimer!==void 0&&(window.clearTimeout(this.repeatTimer),window.clearInterval(this.repeatTimer),this.repeatTimer=void 0)}get layoutDraft(){return this.draft??structuredClone(this.room?.layout??{sections:[]})}editSection(t,i){let s=this.layoutDraft;i(s.sections[t],s.sections),this.draft={sections:[...s.sections]}}sectionName(t){return t.actions?W("actions"):t.role?W(t.role):this.room?.devices.find(i=>i.id===t.device_id)?.name??t.title??t.id}async saveLayout(){!this.api||!this.room||!this.draft||(await this.api.saveLayout(this.room.area_id,this.draft),this.draft=null,this.showToast(o("layout.saved")),await this.refresh())}async saveTemplate(){if(!(!this.api||!this.room))try{let t=await this.api.saveTemplate({name:this.templateName,kind:this.room.template.kind==="room"?"room":"role",shared:this.templateShared,area_id:this.room.area_id,layout:this.layoutDraft});await this.api.chooseTemplate(this.room.area_id,t.id),this.templateName="",this.draft=null,await this.refresh()}catch(t){this.showToast(t.message)}}renderLayoutEditor(){let t=this.room,i=this.layoutDraft,s=(this.overview?.templates??[]).filter(n=>n.kind!=="room"||n.area_id===t.area_id);return d`
      <label class="field">${o("layout.template")}
        <select @change=${async n=>{await this.api.chooseTemplate(t.area_id,n.target.value),this.draft=null,await this.loadRoom()}}>
          ${s.map(n=>d`<option value=${n.id} ?selected=${n.id===t.template.id}>${n.name}${n.owner===null?"":" (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${t.template.shared?o("layout.following"):o("layout.mine")}</div>
      <div class="list">
        ${i.sections.map((n,a)=>d`<div class="row" data-layout-row=${n.id}>
          <div class="grow" style=${n.hidden?"opacity:.45":""}>${this.sectionName(n)}${n.hidden?d` <span class="pill">${o("layout.hidden")}</span>`:u}</div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${a===0} @click=${()=>this.editSection(a,(h,c)=>c.splice(a-1,0,...c.splice(a,1)))}>${y("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("layout.down")} ?disabled=${a===i.sections.length-1} @click=${()=>this.editSection(a,(h,c)=>c.splice(a+1,0,...c.splice(a,1)))}>${y("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${n.hidden?o("layout.show"):o("layout.hide")} @click=${()=>this.editSection(a,h=>h.hidden=!h.hidden)}>${y(n.hidden?"mdi:eye-off":"mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${o("layout.save")}</button>
      </div>
      <h3>${o("layout.save_template")}</h3>
      <label class="field">${o("device.name")}<input .value=${this.templateName} @input=${n=>this.templateName=n.target.value} /></label>
      ${t.permissions.edit?d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${n=>this.templateShared=n.target.checked} />${o("layout.shared")}</label>`:u}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${o("save")}</button></div>`}renderHeader(){let t=this.overview?.rooms??[],i=this.room,s=i&&(i.permissions.edit||i.permissions.learn);return d`<div class="header">
      ${this.config.room?d`<div class="grow" style="flex:1;font-size:16px">${this.config.title??i?.name??""}</div>`:d`<div class="rooms" role="tablist" aria-label=${o("room.pick")}>
            ${t.map(n=>d`<button class="chip ${n.area_id===this.areaId?"on":""} ${n.configured?"":"dim"}"
              role="tab" aria-selected=${n.area_id===this.areaId} @click=${()=>this.pickRoom(n.area_id)}>${n.name}</button>`)}
          </div>`}
      ${s&&i?.permissions.learn?d`<button class="icon-btn ${this.learnMode?"on":""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${()=>this.learnMode=!this.learnMode}>${y("mdi:school")}</button>`:u}
      <button class="icon-btn ${this.editing?"on":""}" title=${this.editing?o("edit.done"):o("edit.open")}
        aria-pressed=${this.editing} @click=${()=>{this.editing=!this.editing,this.draft=null}}>${y(this.editing?"mdi:check":"mdi:pencil")}</button>
    </div>`}renderRemote(){let t=this.room,i=this.handlers();if(!t.devices.length&&!t.actions.length)return d`<div class="empty">${t.permissions.edit?o("room.empty_can_edit"):o("room.empty")}</div>`;let s=d`<div class="tabs">
      <button class="tab ${this.tab==="room"?"on":""}" @click=${()=>this.tab="room"}>${y("mdi:sofa")}${o("tab.room")}</button>
      ${t.devices.map(a=>d`<button class="tab ${this.tab===a.id?"on":""}" @click=${()=>this.tab=a.id}>${y(a.icon)}${a.name}</button>`)}
    </div>`,n=this.tab==="room"?t.sections:t.devices.find(a=>a.id===this.tab)?.remote??[];return d`${s}${Kt(n,i)}`}renderEdit(){let t=this.room,i=[["layout",o("edit.layout"),!0],["devices",o("edit.devices"),t.permissions.edit||t.permissions.learn],["room",o("edit.room"),t.permissions.edit],["import",o("edit.import"),t.permissions.admin]],s=Object.fromEntries(Object.entries(this.overview?.device_types??{}).map(([n,a])=>[n,a.commands]));return d`<div class="panel">
      <div class="tabs">${i.filter(([,,n])=>n).map(([n,a])=>d`<button class="tab ${this.editTab===n?"on":""}" @click=${()=>this.editTab=n}>${a}</button>`)}</div>
      ${this.editTab==="layout"?this.renderLayoutEditor():u}
      ${this.editTab==="devices"?d`<ua-devices-panel .api=${this.api} .room=${t} .transmitters=${this.transmitters} .deviceCommands=${s}></ua-devices-panel>`:u}
      ${this.editTab==="room"?d`<ua-room-panel .api=${this.api} .room=${t} .transmitters=${this.transmitters} .templates=${this.overview?.templates??[]}></ua-room-panel>`:u}
      ${this.editTab==="import"?d`<ua-import-panel .api=${this.api} .room=${t}></ua-import-panel>`:u}
    </div>`}renderDialog(){let t=this.dialog,i=this.room;if(!t||!i)return u;let s="deviceId"in t?i.setup?.devices.find(a=>a.id===t.deviceId):void 0,n={api:this.api,room:i,transmitters:this.transmitters};switch(t.kind){case"add":return d`<ua-add-device .api=${n.api} .room=${i} .transmitters=${this.transmitters} .suggestions=${t.suggestions}></ua-add-device>`;case"learn":return s?d`<ua-learn .api=${n.api} .room=${i} .transmitters=${this.transmitters} .device=${s} .commands=${t.commands}></ua-learn>`:u;case"paste":return s?d`<ua-paste .api=${n.api} .room=${i} .device=${s} .command=${t.command}></ua-paste>`:u;case"library":return s?d`<ua-library .api=${n.api} .room=${i} .device=${s}></ua-library>`:u;case"train":return s?d`<ua-train .api=${n.api} .room=${i} .transmitters=${this.transmitters} .device=${s}></ua-train>`:u}}async openAdd(){if(!this.api||!this.room)return;let t=[];try{t=await this.api.suggestions(this.room.area_id)}catch{}this.dialog={kind:"add",suggestions:t}}missingFor(t){return this.room?.devices.find(i=>i.id===t)?.missing??[]}render(){return this.room?d`<ha-card
      @ua-changed=${()=>{this.loadRoom()}}
      @ua-dialog-closed=${t=>{this.dialog=null,t.detail?.changed&&this.loadRoom()}}
      @ua-open-add=${()=>{this.openAdd()}}
      @ua-open-learn=${t=>this.dialog={kind:"learn",deviceId:t.detail.deviceId,commands:t.detail.commands??this.missingFor(t.detail.deviceId)}}
      @ua-open-paste=${t=>this.dialog={kind:"paste",deviceId:t.detail.deviceId,command:t.detail.command}}
      @ua-open-library=${t=>this.dialog={kind:"library",deviceId:t.detail.deviceId}}
      @ua-open-train=${t=>this.dialog={kind:"train",deviceId:t.detail.deviceId}}
    >
      ${this.renderHeader()}
      ${this.heard?d`<div class="banner"><span class="grow">${o("heard.banner",{room:this.heard.room,protocol:this.heard.protocol})}</span>
            <button class="action primary" @click=${async()=>{await this.pickRoom(this.heard.area_id),this.heard=null,this.editing=!0,this.openAdd()}}>${o("heard.setup")}</button>
            <button class="action" @click=${()=>this.heard=null}>${o("heard.dismiss")}</button></div>`:u}
      ${this.renderRemote()}
      ${this.editing?this.renderEdit():u}
      ${this.toast?d`<div class="toast" role="status">${this.toast}</div>`:u}
      ${this.renderDialog()}
    </ha-card>`:d`<ha-card><div class="empty">…</div></ha-card>`}};b.styles=N,l([v({attribute:!1})],b.prototype,"hass",2),l([p()],b.prototype,"config",2),l([p()],b.prototype,"overview",2),l([p()],b.prototype,"room",2),l([p()],b.prototype,"areaId",2),l([p()],b.prototype,"tab",2),l([p()],b.prototype,"editing",2),l([p()],b.prototype,"editTab",2),l([p()],b.prototype,"learnMode",2),l([p()],b.prototype,"dialog",2),l([p()],b.prototype,"transmitters",2),l([p()],b.prototype,"heard",2),l([p()],b.prototype,"toast",2),l([p()],b.prototype,"flash",2),l([p()],b.prototype,"draft",2),l([p()],b.prototype,"templateName",2),l([p()],b.prototype,"templateShared",2),b=l([_("remote-ua-card")],b);window.customCards=window.customCards??[];window.customCards.some(r=>r.type==="remote-ua-card")||window.customCards.push({type:"remote-ua-card",name:"Universal Remote",description:"A remote for the room you are in.",preview:!1});console.info(`%c REMOTE-UA-CARD %c ${_e} `,"background:#03a9f4;color:#fff","");export{b as RemoteUaCard};
