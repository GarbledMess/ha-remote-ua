var Ue=Object.defineProperty;var et=Object.getOwnPropertyDescriptor;var c=(r,i,e,t)=>{for(var s=t>1?void 0:t?et(i,e):i,n=r.length-1,a;n>=0;n--)(a=r[n])&&(s=(t?a(i,e,s):a(s))||s);return t&&s&&Ue(i,e,s),s};var de=globalThis,le=de.ShadowRoot&&(de.ShadyCSS===void 0||de.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,be=Symbol(),Ie=new WeakMap,Q=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==be)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(le&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Ie.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Ie.set(e,i))}return i}toString(){return this.cssText}},Me=r=>new Q(typeof r=="string"?r:r+"",void 0,be),Z=(r,...i)=>{let e=r.length===1?r[0]:i.reduce((t,s,n)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new Q(e,r,be)},Le=(r,i)=>{if(le)r.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),s=de.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,r.appendChild(t)}},fe=le?r=>r:r=>r instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return Me(e)})(r):r;var{is:tt,defineProperty:it,getOwnPropertyDescriptor:st,getOwnPropertyNames:rt,getOwnPropertySymbols:nt,getPrototypeOf:at}=Object,ce=globalThis,Pe=ce.trustedTypes,ot=Pe?Pe.emptyScript:"",dt=ce.reactiveElementPolyfillSupport,U=(r,i)=>r,ee={toAttribute(r,i){switch(i){case Boolean:r=r?ot:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,i){let e=r;switch(i){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},ue=(r,i)=>!tt(r,i),He={attribute:!0,type:String,converter:ee,reflect:!1,useDefault:!1,hasChanged:ue};Symbol.metadata??=Symbol("metadata"),ce.litPropertyMetadata??=new WeakMap;var M=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=He){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&it(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){let{get:s,set:n}=st(this.prototype,i)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let p=s?.call(this);n?.call(this,a),this.requestUpdate(i,p,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??He}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let i=at(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,t=[...rt(e),...nt(e)];for(let s of t)this.createProperty(s,e[s])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let s of t)e.unshift(fe(s))}else i!==void 0&&e.push(fe(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Le(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:ee).toAttribute(e,t.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,e){let t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let n=t.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:ee;this._$Em=s;let p=a.fromAttribute(e,n.type);this[s]=p??this._$Ej?.get(s)??p,this._$Em=null}}requestUpdate(i,e,t,s=!1,n){if(i!==void 0){let a=this.constructor;if(s===!1&&(n=this[i]),t??=a.getPropertyOptions(i),!((t.hasChanged??ue)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:n},a){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??e??this[i]),n!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,n]of t){let{wrapped:a}=n,p=this[s];a!==!0||this._$AL.has(s)||p===void 0||this.C(s,void 0,n,p)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};M.elementStyles=[],M.shadowRootOptions={mode:"open"},M[U("elementProperties")]=new Map,M[U("finalized")]=new Map,dt?.({ReactiveElement:M}),(ce.reactiveElementVersions??=[]).push("2.1.2");var Ee=globalThis,ze=r=>r,pe=Ee.trustedTypes,Ne=pe?pe.createPolicy("lit-html",{createHTML:r=>r}):void 0,qe="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Fe="?"+N,lt=`<${Fe}>`,F=document,ie=()=>F.createComment(""),se=r=>r===null||typeof r!="object"&&typeof r!="function",Se=Array.isArray,ct=r=>Se(r)||typeof r?.[Symbol.iterator]=="function",$e=`[ 	
\f\r]`,te=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Oe=/-->/g,De=/>/g,j=RegExp(`>|${$e}(?:([^\\s"'>=/]+)(${$e}*=${$e}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ve=/'/g,Be=/"/g,We=/^(?:script|style|textarea|title)$/i,Te=r=>(i,...e)=>({_$litType$:r,strings:i,values:e}),d=Te(1),Dt=Te(2),Vt=Te(3),W=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),je=new WeakMap,q=F.createTreeWalker(F,129);function Ge(r,i){if(!Se(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ne!==void 0?Ne.createHTML(i):i}var ut=(r,i)=>{let e=r.length-1,t=[],s,n=i===2?"<svg>":i===3?"<math>":"",a=te;for(let p=0;p<e;p++){let l=r[p],m,g,b=-1,E=0;for(;E<l.length&&(a.lastIndex=E,g=a.exec(l),g!==null);)E=a.lastIndex,a===te?g[1]==="!--"?a=Oe:g[1]!==void 0?a=De:g[2]!==void 0?(We.test(g[2])&&(s=RegExp("</"+g[2],"g")),a=j):g[3]!==void 0&&(a=j):a===j?g[0]===">"?(a=s??te,b=-1):g[1]===void 0?b=-2:(b=a.lastIndex-g[2].length,m=g[1],a=g[3]===void 0?j:g[3]==='"'?Be:Ve):a===Be||a===Ve?a=j:a===Oe||a===De?a=te:(a=j,s=void 0);let I=a===j&&r[p+1].startsWith("/>")?" ":"";n+=a===te?l+lt:b>=0?(t.push(m),l.slice(0,b)+qe+l.slice(b)+N+I):l+N+(b===-2?p:I)}return[Ge(r,n+(r[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},re=class r{constructor({strings:i,_$litType$:e},t){let s;this.parts=[];let n=0,a=0,p=i.length-1,l=this.parts,[m,g]=ut(i,e);if(this.el=r.createElement(m,t),q.currentNode=this.el.content,e===2||e===3){let b=this.el.content.firstChild;b.replaceWith(...b.childNodes)}for(;(s=q.nextNode())!==null&&l.length<p;){if(s.nodeType===1){if(s.hasAttributes())for(let b of s.getAttributeNames())if(b.endsWith(qe)){let E=g[a++],I=s.getAttribute(b).split(N),oe=/([.?@])?(.*)/.exec(E);l.push({type:1,index:n,name:oe[2],strings:I,ctor:oe[1]==="."?we:oe[1]==="?"?_e:oe[1]==="@"?ke:J}),s.removeAttribute(b)}else b.startsWith(N)&&(l.push({type:6,index:n}),s.removeAttribute(b));if(We.test(s.tagName)){let b=s.textContent.split(N),E=b.length-1;if(E>0){s.textContent=pe?pe.emptyScript:"";for(let I=0;I<E;I++)s.append(b[I],ie()),q.nextNode(),l.push({type:2,index:++n});s.append(b[E],ie())}}}else if(s.nodeType===8)if(s.data===Fe)l.push({type:2,index:n});else{let b=-1;for(;(b=s.data.indexOf(N,b+1))!==-1;)l.push({type:7,index:n}),b+=N.length-1}n++}}static createElement(i,e){let t=F.createElement("template");return t.innerHTML=i,t}};function Y(r,i,e=r,t){if(i===W)return i;let s=t!==void 0?e._$Co?.[t]:e._$Cl,n=se(i)?void 0:i._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(i=Y(r,s._$AS(r,i.values),s,t)),i}var ye=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,s=(i?.creationScope??F).importNode(e,!0);q.currentNode=s;let n=q.nextNode(),a=0,p=0,l=t[0];for(;l!==void 0;){if(a===l.index){let m;l.type===2?m=new ne(n,n.nextSibling,this,i):l.type===1?m=new l.ctor(n,l.name,l.strings,this,i):l.type===6&&(m=new xe(n,this,i)),this._$AV.push(m),l=t[++p]}a!==l?.index&&(n=q.nextNode(),a++)}return q.currentNode=F,s}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},ne=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=Y(this,i,e),se(i)?i===u||i==null||i===""?(this._$AH!==u&&this._$AR(),this._$AH=u):i!==this._$AH&&i!==W&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):ct(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==u&&se(this._$AH)?this._$AA.nextSibling.data=i:this.T(F.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,s=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=re.createElement(Ge(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new ye(s,this),a=n.u(this.options);n.p(e),this.T(a),this._$AH=n}}_$AC(i){let e=je.get(i.strings);return e===void 0&&je.set(i.strings,e=new re(i)),e}k(i){Se(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let n of i)s===e.length?e.push(t=new r(this.O(ie()),this.O(ie()),this,this.options)):t=e[s],t._$AI(n),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=ze(i).nextSibling;ze(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,s,n){this.type=1,this._$AH=u,this._$AN=void 0,this.element=i,this.name=e,this._$AM=s,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=u}_$AI(i,e=this,t,s){let n=this.strings,a=!1;if(n===void 0)i=Y(this,i,e,0),a=!se(i)||i!==this._$AH&&i!==W,a&&(this._$AH=i);else{let p=i,l,m;for(i=n[0],l=0;l<n.length-1;l++)m=Y(this,p[t+l],e,l),m===W&&(m=this._$AH[l]),a||=!se(m)||m!==this._$AH[l],m===u?i=u:i!==u&&(i+=(m??"")+n[l+1]),this._$AH[l]=m}a&&!s&&this.j(i)}j(i){i===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},we=class extends J{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===u?void 0:i}},_e=class extends J{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==u)}},ke=class extends J{constructor(i,e,t,s,n){super(i,e,t,s,n),this.type=5}_$AI(i,e=this){if((i=Y(this,i,e,0)??u)===W)return;let t=this._$AH,s=i===u&&t!==u||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,n=i!==u&&(t===u||s);s&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},xe=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){Y(this,i)}};var pt=Ee.litHtmlPolyfillSupport;pt?.(re,ne),(Ee.litHtmlVersions??=[]).push("3.3.3");var Ke=(r,i,e)=>{let t=e?.renderBefore??i,s=t._$litPart$;if(s===void 0){let n=e?.renderBefore??null;t._$litPart$=s=new ne(i.insertBefore(ie(),n),n,void 0,e??{})}return s._$AI(r),s};var Ae=globalThis,w=class extends M{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ke(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};w._$litElement$=!0,w.finalized=!0,Ae.litElementHydrateSupport?.({LitElement:w});var ht=Ae.litElementPolyfillSupport;ht?.({LitElement:w});(Ae.litElementVersions??=[]).push("4.2.2");var _=r=>(i,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(r,i)}):customElements.define(r,i)};var mt={attribute:!0,type:String,converter:ee,reflect:!1,hasChanged:ue},vt=(r=mt,i,e)=>{let{kind:t,metadata:s}=e,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),t==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(e.name,r),t==="accessor"){let{name:a}=e;return{set(p){let l=i.get.call(this);i.set.call(this,p),this.requestUpdate(a,l,r,!0,p)},init(p){return p!==void 0&&this.C(a,void 0,r,p),p}}}if(t==="setter"){let{name:a}=e;return function(p){let l=this[a];i.call(this,p),this.requestUpdate(a,l,r,!0,p)}}throw Error("Unsupported decorator location: "+t)};function v(r){return(i,e)=>typeof e=="object"?vt(r,i,e):((t,s,n)=>{let a=s.hasOwnProperty(n);return s.constructor.createProperty(n,t),a?Object.getOwnPropertyDescriptor(s,n):void 0})(r,i,e)}function h(r){return v({...r,state:!0,attribute:!1})}var me="remote_ua",ve=class{constructor(i){this.hass=i;this.overview=()=>this.ws("overview");this.room=i=>this.ws("room",{area_id:i});this.suggestions=i=>this.ws("suggestions",{area_id:i});this.transmitters=()=>this.ws("transmitters");this.setFocus=(i,e)=>this.ws("room/focus",{area_id:i,device_id:e});this.updateUser=i=>this.ws("user/update",i);this.chooseTemplate=(i,e)=>this.ws("layout/choose",{area_id:i,template_id:e});this.saveLayout=(i,e)=>this.ws("layout/save",{area_id:i,layout:e});this.saveDefaultLayout=(i,e)=>this.ws("layout/save_default",{area_id:i,layout:e});this.saveTemplate=i=>this.ws("template/save",i);this.deleteTemplate=i=>this.ws("template/delete",{template_id:i});this.updateRoom=(i,e)=>this.ws("room/update",{area_id:i,...e});this.createDevice=(i,e)=>this.ws("device/create",{area_id:i,...e});this.guess=()=>this.ws("guess");this.setNetworkCommand=(i,e,t)=>this.ws("code/network",{device_id:i,command:e,action:t});this.updateDevice=(i,e)=>this.ws("device/update",{device_id:i,...e});this.deleteDevice=i=>this.ws("device/delete",{device_id:i});this.send=(i,e,t=!1)=>this.ws("send",{device_id:i,command:e,confirm:t});this.runAction=(i,e)=>this.ws("action/run",{area_id:i,action_id:e});this.pasteCode=(i,e,t,s="auto")=>this.ws("code/paste",{device_id:i,command:e,code:t,format:s});this.storeCode=(i,e,t)=>this.ws("code/store",{device_id:i,command:e,code:t});this.clearCode=(i,e)=>this.ws("code/clear",{device_id:i,command:e});this.learnBroadlink=(i,e)=>this.ws("learn/broadlink",{device_id:i,command:e});this.search=(i,e)=>this.ws("library/search",{query:i,category:e});this.importLibrary=i=>this.ws("library/import",i);this.identify=(i,e,t,s)=>this.ws("identify",{area_id:i,codes:e,brand:t,category:s});this.bind=(i,e,t=!1)=>this.ws("bind",{device_id:i,set_id:e,overwrite:t});this.sendCandidate=(i,e,t="power")=>this.ws("candidate/send",{device_id:i,set_id:e,command:t});this.migratePreview=i=>this.ws("migrate/preview",i);this.migrateRun=i=>this.ws("migrate/run",i)}setHass(i){this.hass=i}ws(i,e={}){return this.hass.callWS({type:`${me}/${i}`,...e})}capture(i,e,t){return this.hass.connection.subscribeMessage(t,{type:`${me}/capture`,area_id:i,receivers:e})}train(i,e){return this.hass.connection.subscribeMessage(e,{type:`${me}/train`,...i})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:`${me}/subscribe`})}};var O=Z`
  :host {
    /* Home Assistant's own tokens, with its defaults as fallbacks. */
    --ua-gap: 8px;
    --ua-radius: var(--ha-border-radius-md, 8px);
    --ua-radius-lg: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
    --ua-btn-bg: var(--secondary-background-color, #f2f2f2);
    --ua-btn-hover: color-mix(in srgb, var(--primary-text-color, #212121) 6%, var(--ua-btn-bg));
    --ua-btn-pressed: color-mix(in srgb, var(--primary-color, #03a9f4) 24%, var(--ua-btn-bg));
    --ua-btn-fg: var(--primary-text-color, #212121);
    --ua-accent: var(--primary-color, #03a9f4);
    --ua-muted: var(--secondary-text-color, #727272);
    --ua-ok: var(--success-color, #43a047);
    --ua-warn: var(--error-color, #db4437);
    display: block;
  }
  .denied { display: flex; flex-direction: column; align-items: center; gap: 10px; }
  ha-card {
    padding: 16px;
    overflow: hidden;
  }
  button:focus-visible, select:focus-visible { outline: 2px solid var(--ua-accent); outline-offset: 2px; }
  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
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
    border-radius: var(--ua-radius);
    height: 32px;
    box-sizing: border-box;
    padding: 0 12px;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    cursor: pointer;
  }
  .chip.on {
    background: color-mix(in srgb, var(--ua-accent) 16%, transparent);
    border-color: transparent;
    color: var(--ua-accent);
  }
  .chip.dim { opacity: 0.6; }
  .focus { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 4px 0 8px; }
  .focus-label { color: var(--ua-muted); font-size: 13px; flex-basis: 100%; }
  select.chip.more { width: auto; flex: none; appearance: auto; margin-right: 2px; }
  .found h3 { margin: 4px 0; }
  .found .row ha-icon { color: var(--ua-accent); }
  .field.phone { margin: -2px 0 10px; }
  .chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; margin: 0 6px 0 -4px; }
  .rooms.prominent { flex-wrap: wrap; overflow: visible; padding: 6px; border-radius: var(--ua-radius-lg); outline: 2px solid var(--ua-accent); outline-offset: -2px; }
  .rooms.prominent .chip { height: 36px; padding: 0 16px; }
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
  .icon-btn:hover { background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  .icon-btn.on { background: color-mix(in srgb, var(--ua-accent) 16%, transparent); color: var(--ua-accent); }
  .tabs {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--divider-color, #ddd);
    margin-bottom: 12px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs::-webkit-scrollbar { display: none; }
  .tab {
    border: none;
    background: none;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    padding: 10px 12px;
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
    font-size: 14px;
    font-weight: 500;
    color: var(--ua-muted);
    margin: 0 2px 6px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--ua-gap);
  }
  .grid.four { grid-template-columns: repeat(4, 1fr); }
  .grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; }
  .grid.side { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 1fr; }
  .grid.one { grid-template-columns: minmax(0, 1fr); }
  .grid.one .btn, .grid.two .btn, .grid.side .btn { min-height: 0; }
  .btn {
    position: relative;
    border: none;
    background: var(--ua-btn-bg);
    color: var(--ua-btn-fg);
    border-radius: var(--ua-radius);
    min-height: 56px;
    min-width: 0;
    padding: 6px 4px;
    font: inherit;
    font-size: 13px;
    line-height: 1.2;
    text-align: center;
    overflow-wrap: anywhere;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease;
  }
  @media (hover: hover) {
    .btn:hover { background: var(--ua-btn-hover); }
  }
  .btn.pressed { background: var(--ua-btn-pressed); transition: none; }
  .btn.wide { grid-column: span 2; }
  .btn.missing { opacity: 0.35; filter: grayscale(1); cursor: default; }
  .btn.missing:hover { background: var(--ua-btn-bg); }
  .btn.learnable { opacity: 1; filter: none; outline: 2px dashed var(--ua-warn); outline-offset: -2px; cursor: pointer; }
  .btn.power { color: var(--ua-warn); }
  .btn .num { font-size: 22px; font-weight: 400; }
  .btn.flash { animation: flash 0.8s ease-out; }
  @keyframes flash {
    0% { box-shadow: inset 0 0 0 2px var(--ua-ok); }
    100% { box-shadow: inset 0 0 0 2px transparent; }
  }
  .dpad {
    --cell: min(72px, calc((100vw - 64px) / 4));
    display: grid;
    grid-template-columns: repeat(3, var(--cell));
    grid-auto-rows: var(--cell);
    gap: var(--ua-gap);
    justify-content: center;
  }
  .dpad .btn { min-height: 0; }
  .dpad .ok { background: var(--ua-accent); color: var(--text-primary-color, #fff); }
  .dpad .ok:hover { background: color-mix(in srgb, #000 8%, var(--ua-accent)); }
  .dpad .ok.pressed { background: color-mix(in srgb, #000 18%, var(--ua-accent)); }
  .dpad-extra { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--ua-gap); margin-top: var(--ua-gap); }
  /* Rockers are a quarter of the row; anything beside them fills the rest. */
  .rockers { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); gap: var(--ua-gap); }
  .rockers.pair { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr); }
  .rockers.pair.bare { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rocker {
    display: flex;
    flex-direction: column;
    min-height: 128px;
    background: var(--ua-btn-bg);
    border-radius: var(--ua-radius);
    overflow: hidden;
  }
  .rocker .btn { flex: 1; min-height: 52px; border-radius: 0; background: transparent; }
  .rocker .btn:hover { background: var(--ua-btn-hover); }
  .rocker .btn.pressed { background: var(--ua-btn-pressed); }
  .rocker .label { flex: none; text-align: center; font-size: 12px; font-weight: 500; line-height: 16px; color: var(--ua-muted); }
  .empty { color: var(--ua-muted); padding: 24px 8px; text-align: center; }
  .banner {
    display: flex;
    align-items: center;
    gap: 8px;
    background: color-mix(in srgb, var(--info-color, #039be5) 12%, transparent);
    border-radius: var(--ua-radius);
    padding: 8px 12px;
    margin-bottom: 12px;
    font-size: 14px;
  }
  .banner .grow { flex: 1; }
  .banner.error { background: color-mix(in srgb, var(--ua-warn) 12%, transparent); }
  .banner.unsure { background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent); }
  .banner > ha-icon { color: var(--warning-color, #ffa600); }
  .toast {
    position: sticky;
    bottom: 0;
    margin-top: 8px;
    background: var(--primary-text-color, #222);
    color: var(--card-background-color, #fff);
    border-radius: var(--ua-radius);
    padding: 10px 14px;
    font-size: 14px;
  }
  /* edit panel */
  .panel { border-top: 1px solid var(--divider-color, #ddd); margin-top: 8px; padding-top: 10px; }
  .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; min-height: 40px; }
  .row .grow { flex: 1; min-width: 0; }
  .row .sub { font-size: 12px; color: var(--ua-muted); }
  .list { border: 1px solid var(--divider-color, #ddd); border-radius: var(--ua-radius); padding: 0 10px; margin-bottom: 12px; }
  .list .row + .row { border-top: 1px solid var(--divider-color, #eee); }
  .pill { font-size: 11px; border-radius: 999px; padding: 2px 8px; background: var(--ua-btn-bg); color: var(--ua-muted); white-space: nowrap; }
  .pill.ok { background: rgba(67, 160, 71, 0.15); color: var(--ua-ok); }
  .pill.warn { background: rgba(219, 68, 55, 0.12); color: var(--ua-warn); }
  .action {
    border: 1px solid var(--ua-accent);
    color: var(--ua-accent);
    background: transparent;
    border-radius: var(--ua-radius);
    height: 36px;
    box-sizing: border-box;
    padding: 0 14px;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
  }
  .action:hover { background: color-mix(in srgb, var(--ua-accent) 8%, transparent); }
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
    scrollbar-width: thin;
    border-radius: var(--ua-radius-lg) var(--ua-radius-lg) 0 0;
    padding: 16px 16px 20px;
    box-sizing: border-box;
  }
  @media (min-width: 600px) {
    .scrim { align-items: center; }
    .dialog { border-radius: var(--ua-radius-lg); }
  }
  .dialog h2 { margin: 0 0 12px; font-size: 20px; font-weight: 400; }
  .big-prompt { font-size: 17px; text-align: center; padding: 20px 8px; }
  .pulse { width: 56px; height: 56px; margin: 0 auto 8px; border-radius: 50%; background: var(--ua-accent); animation: pulse 1.4s infinite; display: flex; align-items: center; justify-content: center; color: var(--text-primary-color, #fff); }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ua-accent) 60%, transparent); } 70% { box-shadow: 0 0 0 18px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
  .match { border: 1px solid var(--divider-color, #ddd); border-radius: var(--ua-radius); padding: 10px; margin-bottom: 8px; }
  .match.best { border-color: var(--ua-ok); }
  .progress { height: 4px; background: var(--ua-btn-bg); border-radius: 2px; overflow: hidden; margin: 8px 0; }
  .progress > div { height: 100%; background: var(--ua-accent); }
`;var gt={"room.pick":"Room","focus.label":"Arrows and menus control","access.denied":"You don't have access to the remote. An admin can add you in Settings \u2192 Devices & services \u2192 Universal Remote \u2192 Configure.","room.empty":"Nothing is set up in this room yet.","room.empty_can_edit":"Nothing is set up in this room yet. Tap the pencil to add a device.","tab.room":"Room","edit.open":"Edit","edit.done":"Done","edit.layout":"Layout","edit.devices":"Devices","edit.room":"Room setup","edit.import":"Import","layout.template":"Layout","layout.following":"Following shared layout","layout.mine":"Your own layout","layout.hide":"Hide","layout.show":"Show","layout.up":"Move up","layout.down":"Move down","layout.save":"Save my layout","layout.save_template":"Save as template","layout.shared":"Share with everyone","layout.saved":"Saved. Only your remote changed.","layout.save_default":"Set default","layout.saved_default":"Saved as this room's default. Anyone who saved their own layout keeps it.","layout.hidden":"hidden","device.add":"Add device","device.name":"Name","device.type":"Type","device.transmitter":"Sends through","device.fallback":"Fallback transmitter","device.none":"None","device.delete":"Remove device","device.codes":"Buttons","device.learned":"learned","device.missing":"missing","device.suggested":"Found in this room","found.title":"Already in Home Assistant","found.note":"Devices in a room are set up there automatically. These have no room in Home Assistant yet, so pick which to add here. Learned Broadlink buttons come with them.","found.learned":"{count} learned on {remote}","found.network":"No IR needed","found.in":"in {room}","found.add":"Add","found.added":"{name} added with {count} buttons.","found.other":"Or set one up from scratch","rooms.more":"More rooms\u2026","guess.phone":"Which Bermuda sensor is your phone?","guess.phone_none":"Not listed","device.bound_to":"Code set","codes.learn":"Learn","codes.paste":"Paste","codes.clear":"Clear","codes.guided":"Learn missing buttons","codes.library":"Find codes","codes.train":"Auto-train","codes.paste_hint":"Raw timings, Pronto hex or Broadlink base64","wizard.title":"Add a device","wizard.next":"Next","wizard.back":"Back","wizard.cancel":"Cancel","wizard.finish":"Finish","wizard.press_power":"Point your remote at {receiver} and press Power.","wizard.press_more":"Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.","wizard.no_receiver":"This room has no receiver we can listen on, so search the library by brand instead.","wizard.brand":"Brand or model","wizard.search":"Search","wizard.looks_like":"Looks like {name}, matched {matched} of {of}.","wizard.test":"Test power","wizard.did_it_work":"Did the device react?","wizard.yes_bind":"Yes, use these codes","wizard.no_next":"No, try the next one","wizard.skip_learn":"Skip and learn buttons myself","wizard.bound":"{count} buttons set from {name}. {missing} still need learning.","wizard.heard":"Heard by the room's receiver.","wizard.not_heard":"The room's receiver did not hear it.","learn.title":"Learn {device}","learn.press":"Press {button} on your remote.","learn.broadlink_press":"The Broadlink is listening. Press {button} on your remote now.","learn.captured":"Captured {label}","learn.skip":"Skip","learn.done":"All buttons are set.","learn.retry":"Try again","train.title":"Auto-train","train.from":"Send with","train.to":"Teach","train.start":"Start","train.learned":"learned","train.not_heard":"not heard","train.failed":"failed","roles.title":"Who does what","roles.note":"Pick which device each part of the Room remote uses. Default: power and volume from the TV, arrows and menus from a streamer such as a Fire TV.","roles.auto":"Default","roles.off":"Off (hide it)","actions.title":"Room actions","actions.add":"Add action","actions.name":"Action name","actions.steps":"Steps","actions.add_command":"Press a button","actions.add_service":"Call an action","actions.add_delay":"Wait","perms.title":"Permissions in this room","perms.learn":"Learn codes","perms.edit":"Edit setup","perms.inherit":"Same as everywhere","perms.admins":"Admins only","perms.everyone":"Everyone","perms.selected":"Selected users","receivers.title":"Receivers","migrate.title":"Import the old remote","migrate.path":"Dashboard file (inside config)","migrate.state":"State helper","migrate.preview":"Preview","migrate.run":"Import into this room","migrate.learned":"{learned} of {total} buttons learned","migrate.done":"Imported. The old dashboard and helpers were not changed.","guess.unsure":"Not sure which room you're in. Pick one:","guess.guessed":"Guessed from {reasons}","reason.bermuda":"your phone's location","reason.presence":"presence sensors","reason.unifi":"your Wi-Fi access point","reason.only_occupied":"the only occupied room","me.title":"Room choice","me.hold":"When I open the remote","hold.guess_on_open":"Guess my room every time","hold.sticky":"Keep the room I picked","hold.guess_after":"Keep my pick for a while, then guess","me.minutes":"Minutes to keep my pick","me.sensor":"Phone location sensor","me.sensor_auto":"Automatic (from my person)","me.pin":"Keep this screen on {room}","me.pin_note":"For a wall tablet. Saved in this browser only.","me.now":"Now: {room} ({level})","net.from":"Controlled through {entity}","net.refresh":"Refresh buttons","net.apps":"Apps on the remote","net.set":"Set","net.command":"Command sent to {entity}","net.not_mapped":"not mapped","net.added":"{count} buttons set up from {name}. Nothing to learn.","wizard.no_transmitter_needed":"Controlled over the network, no IR transmitter needed.","heard.banner":"New remote heard in {room} ({protocol}). Set it up?","heard.setup":"Set up","heard.dismiss":"Not now","error.generic":"Something went wrong: {msg}","error.not_allowed":"You don't have permission for that.",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete"};function o(r,i={}){let e=gt[r]??r;for(let[t,s]of Object.entries(i))e=e.replaceAll(`{${t}}`,String(s));return e}var Ye={power:"Power",input:"Input",home:"Home",menu:"Menu",up:"Up",down:"Down",left:"Left",right:"Right",ok:"OK",back:"Back",exit:"Exit",info:"Info",guide:"Guide",settings:"Settings",volume_up:"Vol +",volume_down:"Vol \u2212",mute:"Mute",channel_up:"Ch +",channel_down:"Ch \u2212",play_pause:"Play/Pause",stop:"Stop",rewind:"Rewind",fast_forward:"Forward",record:"Record",sound_mode:"Sound mode",bass_up:"Bass +",bass_down:"Bass \u2212",speed_up:"Faster",speed_down:"Slower",previous:"Previous",next:"Next",power_on:"On",power_off:"Off",oscillate:"Oscillate",timer:"Timer",mode:"Mode",light:"Light",focus_in:"Focus +",focus_out:"Focus \u2212",keystone_up:"Keystone +",keystone_down:"Keystone \u2212",blank:"Blank"};function S(r){if(Ye[r])return Ye[r];let i=/^num_(\d)$/.exec(r);return i?i[1]:r.replace(/_/g," ").replace(/^\w/,e=>e.toUpperCase())}var bt={power:"Power",input:"Input",navigation:"Navigation",volume:"Volume",channels:"Channels",playback:"Playback",menu:"Menu",numbers:"Numbers",apps:"Apps",more:"More",actions:"Actions"},G=r=>bt[r]??r,ft={tv:"TV",soundbar:"Soundbar",av_receiver:"AV receiver",streamer:"Streamer",projector:"Projector",fan:"Fan",generic:"Other"},D=r=>ft[r]??r;function f(r){return d`<ha-icon .icon=${r}></ha-icon>`}function $t(r){return r.action_id?`a:${r.action_id}`:`${r.device_id}:${r.command}`}function L(r,i,e="",t){let s=!r.action_id&&!r.available,n=["btn",e,r.wide?"wide":"",s?i.learnMode?"learnable":"missing":"",r.command==="power"?"power":"",i.flash===$t(r)?"flash":""].join(" "),a=r.label||(r.command?S(r.command):""),p=r.command&&/^num_\d$/.test(r.command);return d`<button
    class=${n}
    title=${a}
    aria-label=${a}
    aria-disabled=${s&&!i.learnMode?"true":"false"}
    @pointerdown=${l=>i.down(r,l)}
    @pointermove=${l=>i.move(l)}
    @pointerup=${l=>i.up(l)}
    @pointerleave=${l=>i.cancel(l)}
    @pointercancel=${l=>i.cancel(l)}
    @click=${l=>{l.detail===0&&i.activate(r)}}
    @contextmenu=${l=>l.preventDefault()}
  >
    ${t??(p?d`<span class="num">${a}</span>`:d`${f(r.icon)}<span>${a}</span>`)}
  </button>`}function K(r,i){return r.find(e=>e.command===i)}function yt(r,i){let e=(s,n="")=>{let a=K(r.buttons,s);return a?L(a,i,n,f(a.icon)):d`<span></span>`},t=r.buttons.filter(s=>!["up","down","left","right","ok"].includes(s.command??""));return d`<div class="dpad">
      <span></span>${e("up")}<span></span>
      ${e("left")}${e("ok","ok")}${e("right")}
      <span></span>${e("down")}<span></span>
    </div>
    ${t.length?d`<div class="dpad-extra">${t.map(s=>L(s,i))}</div>`:u}`}function ae(r,i,e,t,s){let n=K(r.buttons,e),a=K(r.buttons,t);return!n&&!a?u:d`<div class="rocker">
    ${n?L(n,i,"",f(n.icon)):u}
    <div class="label">${s}</div>
    ${a?L(a,i,"",f(a.icon)):u}
  </div>`}var X={volume:["volume_up","volume_down","VOL"],channels:["channel_up","channel_down","CH"]};function Re(r){let[i,e]=X[r.role??""]??["",""];return r.buttons.filter(t=>t.command!==i&&t.command!==e)}function wt(r,i){let[e,t,s]=X[r.role],n=Re(r);return d`<div class="rockers ${n.length?"with-side":""}">
    ${ae(r,i,e,t,s)}
    ${n.length?d`<div class="grid side">${n.map(a=>L(a,i))}</div>`:u}
  </div>`}function _t(r,i,e){let t=[...Re(r),...Re(i)];return d`<div class="section" data-section=${r.id}>
    <div class="rockers pair ${t.length?"":"bare"}">
      ${ae(r,e,...X.volume)}
      ${t.length?d`<div class="grid ${t.length===1?"one":"two"}">${t.map(s=>L(s,e))}</div>`:u}
      ${ae(i,e,...X.channels)}
    </div>
  </div>`}var kt=new Set(["power","input","actions"]);function ge(r){return r.kind==="device"?`device:${r.id.split(":")[0]}`:"room"}function xt(r){return r.kind==="actions"?"actions":r.role??""}function Je(r,i){let e=[],t=[],s="",n=()=>{t.length&&e.push(d`<div class="section" data-section="quick"><div class="grid">${t.map(p=>L(p,i))}</div></div>`),t=[]},a=new Set;for(let p of r){if(a.has(p.id))continue;let l=xt(p);if(kt.has(l)){s!==ge(p)&&n(),s=ge(p),t.push(...p.buttons);continue}if(n(),l==="volume"){let m=r.find(g=>g.role==="channels"&&ge(g)===ge(p)&&!a.has(g.id));if(m&&ae(p,i,...X.volume)!==u&&ae(m,i,...X.channels)!==u){a.add(m.id),e.push(_t(p,m,i));continue}}e.push(St(p,i))}return n(),e}function Et(r,i){return d`<div class="grid">
    ${["num_1","num_2","num_3","num_4","num_5","num_6","num_7","num_8","num_9","","num_0",""].map(t=>{let s=t?K(r.buttons,t):void 0;return s?L(s,i):d`<span></span>`})}
  </div>`}function St(r,i,e=!0){let t=r.kind==="actions"?"actions":r.role,s=r.title||(t?G(t):""),n;return t==="navigation"&&K(r.buttons,"up")?n=yt(r,i):t==="volume"&&(K(r.buttons,"volume_up")||K(r.buttons,"volume_down"))||t==="channels"?n=wt(r,i):t==="numbers"?n=Et(r,i):n=d`<div class="grid">${r.buttons.map(a=>L(a,i))}</div>`,d`<div class="section" data-section=${r.id}>
    ${e&&s&&t!=="power"?d`<div class="section-title">${s}</div>`:u}
    ${n}
  </div>`}function T(r,i,e={}){r.dispatchEvent(new CustomEvent(i,{detail:e,bubbles:!0,composed:!0}))}function Xe(r){let i=r;return i?.code==="unauthorized"?o("error.not_allowed"):o("error.generic",{msg:i?.message??String(r)})}var A=class extends w{constructor(){super(...arguments);this.transmitters=[];this.error=""}static{this.styles=O}close(e=!1){T(this,"ua-dialog-closed",{changed:e})}receivers(){return this.room.setup?.receivers??[]}frame(e,t){return d`<div class="scrim" @click=${s=>s.target===s.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-label=${e}>
        <h2>${e}</h2>
        ${this.error?d`<div class="banner error">${this.error}</div>`:u}
        ${t}
      </div>
    </div>`}async guard(e){this.error="";try{await e()}catch(t){this.error=Xe(t)}}};c([v({attribute:!1})],A.prototype,"api",2),c([v({attribute:!1})],A.prototype,"room",2),c([v({attribute:!1})],A.prototype,"transmitters",2),c([h()],A.prototype,"error",2);var y=class extends A{constructor(){super(...arguments);this.suggestions=[];this.step="basics";this.name="";this.type="tv";this.transmitter="";this.entityId=null;this.deviceId="";this.captured=[];this.candidates=[];this.matchIndex=0;this.tested=null;this.query="";this.busy=!1;this.result="";this.network=!1;this.broadlinkDevice=null}connectedCallback(){super.connectedCallback();let e=this.emitters();this.transmitter=this.room.setup?.transmitters[0]??e[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}emitters(){return this.transmitters.filter(e=>e.role==="emitter")}async createDevice(){await this.guard(async()=>{let e=this.name||D(this.type);if(this.entityId){let n=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:"network",entity_id:this.entityId});this.deviceId=n.device_id,this.result=o("net.added",{count:n.commands,name:e}),this.network=!0,this.step="done",T(this,"ua-changed");return}if(this.broadlinkDevice){let n=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:"broadlink",transmitter:this.transmitter,broadlink_device:this.broadlinkDevice,import_learned:!0});this.deviceId=n.device_id,this.result=o("found.added",{name:e,count:n.commands}),this.step="done",T(this,"ua-changed");return}let t=this.transmitter.startsWith("infrared.")?"infrared":"broadlink",s=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:t,transmitter:this.transmitter||null});this.deviceId=s.device_id,this.step="identify",T(this,"ua-changed"),await this.listen()})}async listen(){let e=this.receivers();e.length&&(this.unsub=await this.api.capture(this.room.area_id,e,t=>{let s=this.captured[this.captured.length-1];s&&JSON.stringify(s.identity)===JSON.stringify(t.code.identity)&&t.code.identity||(this.captured=[...this.captured,t.code])}))}async identify(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.identify(this.room.area_id,this.captured,this.query||null,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async search(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.search(this.query,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async test(){let e=this.candidates[this.matchIndex];await this.guard(async()=>{this.tested=await this.api.sendCandidate(this.deviceId,e.id,"power")})}async bind(){let e=this.candidates[this.matchIndex];await this.guard(async()=>{let t=await this.api.bind(this.deviceId,e.id);this.result=o("wizard.bound",{count:t.bound.length,name:e.name,missing:t.missing.length}),this.step="done",T(this,"ua-changed")})}renderBasics(){return d`
      ${this.suggestions.length?d`<div class="note">${o("found.title")}</div>
            <div class="actions-row">
              ${this.suggestions.map(e=>{let t=e.kind==="broadlink"?this.broadlinkDevice===e.broadlink_device&&this.transmitter===e.remote_entity:this.entityId===e.entity_id;return d`<button class="chip ${t?"on":""}"
                  @click=${()=>{if(t){this.entityId=null,this.broadlinkDevice=null;return}this.name=e.name,this.type=e.type,e.kind==="broadlink"?(this.entityId=null,this.broadlinkDevice=e.broadlink_device??null,this.transmitter=e.remote_entity??this.transmitter):(this.broadlinkDevice=null,this.entityId=e.entity_id)}}>${e.name}${e.here||!e.area_name?"":` (${e.area_name})`}</button>`})}
            </div>`:u}
      <label class="field">${o("device.name")}
        <input .value=${this.name} placeholder=${D(this.type)} @input=${e=>this.name=e.target.value} />
      </label>
      <label class="field">${o("device.type")}
        <select @change=${e=>this.type=e.target.value}>
          ${["tv","soundbar","av_receiver","streamer","projector","fan","generic"].map(e=>d`<option value=${e} ?selected=${e===this.type}>${D(e)}</option>`)}
        </select>
      </label>
      ${this.entityId?d`<div class="note">${f("mdi:lan")} ${o("wizard.no_transmitter_needed")}</div>`:d`<label class="field">${o("device.transmitter")}
            <select @change=${e=>this.transmitter=e.target.value}>
              ${this.emitters().map(e=>d`<option value=${e.entity_id} ?selected=${e.entity_id===this.transmitter}>
                  ${e.name}${e.area_name?` (${e.area_name})`:""}</option>`)}
            </select>
          </label>`}
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("wizard.cancel")}</button>
        <button class="action primary" ?disabled=${!this.transmitter&&!this.entityId} @click=${this.createDevice}>${o("wizard.next")}</button>
      </div>`}renderIdentify(){let e=this.receivers(),t=this.transmitters.find(s=>s.entity_id===e[0])?.name??e[0];return d`
      ${e.length?d`<div class="big-prompt">
            <div class="pulse">${f("mdi:remote")}</div>
            ${this.captured.length?o("wizard.press_more",{count:this.captured.length}):o("wizard.press_power",{receiver:t})}
          </div>
          ${this.captured.map(s=>d`<div class="row"><span class="pill ok">${s.label??"raw"}</span></div>`)}`:d`<div class="note">${o("wizard.no_receiver")}</div>`}
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${s=>this.query=s.target.value} />
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>T(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("wizard.skip_learn")}</button>
        ${this.captured.length?d`<button class="action primary" ?disabled=${this.busy} @click=${this.identify}>${o("wizard.next")}</button>`:d`<button class="action primary" ?disabled=${this.busy||!this.query} @click=${this.search}>${o("wizard.search")}</button>`}
      </div>`}renderResults(){let e=this.candidates[this.matchIndex];return e?d`
      <div class="match best">
        <div><b>${e.matched!==void 0?o("wizard.looks_like",{name:e.name,matched:e.matched,of:e.of??0}):e.name}</b></div>
        <div class="sub note">${e.source} · ${e.licence}${e.buttons?` \xB7 ${e.buttons.length} buttons`:""}</div>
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
          <button class="action primary" @click=${()=>T(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>
        </div>`}render(){let e=this.step==="basics"?this.renderBasics():this.step==="identify"?this.renderIdentify():this.step==="results"?this.renderResults():d`<div class="big-prompt">${this.result}</div>
          <div class="actions-row">
            ${this.network?d`<button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button>`:d`<button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
                <button class="action primary" @click=${()=>T(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>`}
          </div>`;return this.frame(o("wizard.title"),e)}};c([v({attribute:!1})],y.prototype,"suggestions",2),c([h()],y.prototype,"step",2),c([h()],y.prototype,"name",2),c([h()],y.prototype,"type",2),c([h()],y.prototype,"transmitter",2),c([h()],y.prototype,"entityId",2),c([h()],y.prototype,"deviceId",2),c([h()],y.prototype,"captured",2),c([h()],y.prototype,"candidates",2),c([h()],y.prototype,"matchIndex",2),c([h()],y.prototype,"tested",2),c([h()],y.prototype,"query",2),c([h()],y.prototype,"busy",2),c([h()],y.prototype,"result",2),c([h()],y.prototype,"network",2),c([h()],y.prototype,"broadlinkDevice",2),y=c([_("ua-add-device")],y);var P=class extends A{constructor(){super(...arguments);this.commands=[];this.index=0;this.status="waiting";this.lastLabel="";this.learning=!1}connectedCallback(){super.connectedCallback(),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}get usesBroadlink(){return(this.device.transmitter??"").startsWith("remote.")&&!this.receivers().length}get current(){return this.commands[this.index]}async start(){if(this.usesBroadlink){this.learnBroadlink();return}await this.guard(async()=>{this.unsub=await this.api.capture(this.room.area_id,this.receivers(),e=>{this.onCode(e.code)})})}async onCode(e){let t=this.current;!t||this.status==="captured"||await this.guard(async()=>{await this.api.storeCode(this.device.id,t,e),this.lastLabel=e.label??"raw code",this.status="captured",T(this,"ua-changed"),setTimeout(()=>this.advance(),700)})}async learnBroadlink(){let e=this.current;if(!(!e||this.learning)){this.learning=!0,this.status="waiting";try{await this.api.learnBroadlink(this.device.id,e),this.status="captured",this.lastLabel="Broadlink",T(this,"ua-changed"),this.learning=!1,setTimeout(()=>this.advance(),700)}catch(t){this.learning=!1,this.status="failed",this.error=Xe(t)}}}advance(){this.index++,this.status="waiting",this.error="",this.usesBroadlink&&this.current&&this.learnBroadlink()}render(){let e=this.current,t=this.commands.length?Math.round(this.index/this.commands.length*100):100,s=e?d`<div class="progress"><div style="width:${t}%"></div></div>
          <div class="big-prompt">
            <div class="pulse">${f("mdi:remote")}</div>
            ${this.status==="captured"?o("learn.captured",{label:this.lastLabel}):this.usesBroadlink?o("learn.broadlink_press",{button:S(e)}):o("learn.press",{button:S(e)})}
          </div>
          <div class="note" style="text-align:center">${this.index+1} / ${this.commands.length}</div>
          <div class="actions-row">
            <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
            ${this.status==="failed"?d`<button class="action primary" @click=${()=>{this.learnBroadlink()}}>${o("learn.retry")}</button>`:u}
            <button class="action" @click=${()=>this.advance()}>${o("learn.skip")}</button>
          </div>`:d`<div class="big-prompt">${o("learn.done")}</div>
          <div class="actions-row"><button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button></div>`;return this.frame(o("learn.title",{device:this.device.name}),s)}};c([v({attribute:!1})],P.prototype,"device",2),c([v({attribute:!1})],P.prototype,"commands",2),c([h()],P.prototype,"index",2),c([h()],P.prototype,"status",2),c([h()],P.prototype,"lastLabel",2),P=c([_("ua-learn")],P);var V=class extends A{constructor(){super(...arguments);this.command="";this.text="";this.name=""}render(){let e=!this.command;return this.frame(`${o("codes.paste")} \xB7 ${this.command?S(this.command):this.device.name}`,d`
      ${e?d`<label class="field">Button name<input .value=${this.name} @input=${t=>this.name=t.target.value} /></label>`:u}
      <label class="field">${o("codes.paste_hint")}
        <textarea .value=${this.text} @input=${t=>this.text=t.target.value}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text||e&&!this.name} @click=${()=>this.guard(async()=>{let t=this.command||this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_");await this.api.pasteCode(this.device.id,t,this.text),this.close(!0)})}>${o("save")}</button>
      </div>`)}};c([v({attribute:!1})],V.prototype,"device",2),c([v()],V.prototype,"command",2),c([h()],V.prototype,"text",2),c([h()],V.prototype,"name",2),V=c([_("ua-paste")],V);var H=class extends A{constructor(){super(...arguments);this.query="";this.results=[];this.busy=!1;this.importText=""}render(){return this.frame(`${o("codes.library")} \xB7 ${this.device.name}`,d`
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${e=>this.query=e.target.value}
          @keydown=${e=>e.key==="Enter"&&this.search()} />
      </label>
      <div class="actions-row">
        <button class="action primary" ?disabled=${this.busy} @click=${this.search}>${o("wizard.search")}</button>
      </div>
      <div class="list">
        ${this.results.map(e=>d`<div class="row">
            <div class="grow">${e.name}<div class="sub">${e.source} · ${D(e.category)} · ${e.licence}</div></div>
            <button class="action" @click=${()=>this.guard(async()=>{await this.api.sendCandidate(this.device.id,e.id,"power")})}>${o("wizard.test")}</button>
            <button class="action primary" @click=${()=>this.guard(async()=>{await this.api.bind(this.device.id,e.id),this.close(!0)})}>${o("wizard.yes_bind")}</button>
          </div>`)}
      </div>
      <details>
        <summary class="note">Import a Flipper .ir or HAIR wig file</summary>
        <textarea .value=${this.importText} @input=${e=>this.importText=e.target.value}></textarea>
        <div class="actions-row">
          <button class="action" ?disabled=${!this.importText} @click=${()=>this.guard(async()=>{let e=await this.api.importLibrary({text:this.importText,name:this.device.name,category:this.device.type});this.results=[e,...this.results],this.importText=""})}>Import</button>
        </div>
      </details>
      <div class="actions-row"><button class="action" @click=${()=>this.close()}>${o("close")}</button></div>`)}async search(){this.busy=!0,await this.guard(async()=>{this.results=await this.api.search(this.query,this.device.type)}),this.busy=!1}};c([v({attribute:!1})],H.prototype,"device",2),c([h()],H.prototype,"query",2),c([h()],H.prototype,"results",2),c([h()],H.prototype,"busy",2),c([h()],H.prototype,"importText",2),H=c([_("ua-library")],H);var z=class extends A{constructor(){super(...arguments);this.source="";this.target="";this.steps=[];this.running=!1}connectedCallback(){super.connectedCallback(),this.source=this.device.transmitter??"";let e=this.transmitters.filter(t=>t.role==="receiver");this.target=e[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}async start(){let e=Object.keys(this.device.commands);this.steps=e.map(t=>({command:t,status:"waiting"})),this.running=!0,await this.guard(async()=>{this.unsub=await this.api.train({device_id:this.device.id,commands:e,source:this.source,target:this.target},t=>{t.type==="step"?this.steps=this.steps.map((s,n)=>n===t.index?{...s,status:String(t.status)}:s):t.type==="done"&&(this.running=!1,T(this,"ua-changed"))})})}render(){let e=(t,s,n)=>d`<select
      @change=${a=>n(a.target.value)}>
      ${this.transmitters.filter(t).map(a=>d`<option value=${a.entity_id} ?selected=${a.entity_id===s}>${a.name}</option>`)}
    </select>`;return this.frame(`${o("train.title")} \xB7 ${this.device.name}`,d`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${o("train.from")}${e(t=>t.role==="emitter",this.source,t=>this.source=t)}</label>
      <label class="field">${o("train.to")}${e(t=>t.role==="receiver"||t.kind==="broadlink",this.target,t=>this.target=t)}</label>
      <div class="list">
        ${this.steps.map(t=>d`<div class="row"><div class="grow">${S(t.command)}</div>
          <span class="pill ${t.status==="learned"?"ok":t.status==="waiting"||t.status==="running"?"":"warn"}">${o(`train.${t.status}`)===`train.${t.status}`?t.status:o(`train.${t.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
        <button class="action primary" ?disabled=${this.running||!this.source||!this.target} @click=${this.start}>${o("train.start")}</button>
      </div>`)}};c([v({attribute:!1})],z.prototype,"device",2),c([h()],z.prototype,"source",2),c([h()],z.prototype,"target",2),c([h()],z.prototype,"steps",2),c([h()],z.prototype,"running",2),z=c([_("ua-train")],z);function k(r,i,e={}){r.dispatchEvent(new CustomEvent(i,{detail:e,bubbles:!0,composed:!0}))}var Tt=["power","input","navigation","volume","channels","playback","menu","numbers","apps"],R=class extends w{constructor(){super(...arguments);this.transmitters=[];this.deviceCommands={};this.open=null;this.editing=null}allCommands(e){let s=[...this.deviceCommands[e.type]??[]];for(let n of[...e.extra_commands,...Object.keys(e.commands)])s.includes(n)||s.push(n);return[...s.filter(n=>!n.startsWith("app_")),...s.filter(n=>n.startsWith("app_"))]}sourceLabel(e){return{broadlink_named:"Broadlink",migrated:"imported",library:"library",captured:"captured",pasted:"pasted",trained:"trained",network:"network"}[e]??e}entryDetail(e){let t=e.action;return t?t.kind==="remote"||t.kind==="adb"?t.command??"":t.kind==="service"?`${t.service}${t.data?.source?` \xB7 ${t.data.source}`:""}`:t.kind==="remote_on"?"remote.turn_on":t.kind==="remote_off"?"remote.turn_off":t.kind:e.label??""}async saveNetwork(e){let t=this.editing;if(!t)return;let s=t.value.trim(),n=e.remote_entity&&!s.startsWith("media_player.")?{kind:"remote",command:s}:{kind:"service",service:s};await this.api.setNetworkCommand(e.id,t.command,n),this.editing=null,k(this,"ua-changed")}renderNetwork(e,t){let s=this.room.permissions,n=e.remote_entity??e.media_entity??e.entity_id??"",a=new Set(e.apps??[]);return d`
      ${s.edit?d`<div class="actions-row">
            <button class="action" @click=${()=>this.updateDevice(e,{refresh:!0})}>${f("mdi:refresh")} ${o("net.refresh")}</button>
          </div>
          ${e.app_sources?.length?d`<div class="note">${o("net.apps")}</div>
              <div class="actions-row" data-apps>
                ${e.app_sources.map(p=>d`<button class="chip ${a.has(p)?"on":""}" @click=${()=>{let l=e.app_sources.filter(m=>m===p?!a.has(p):a.has(m));this.updateDevice(e,{apps:l})}}>${p}</button>`)}
              </div>`:u}`:u}
      <div>
        ${t.map(p=>{let l=e.commands[p],m=this.editing?.device===e.id&&this.editing.command===p;return d`<div class="row" data-command=${p}>
            <div class="grow">${l?.label??S(p)}<div class="sub">${l?`${this.sourceLabel(l.source)}${l.custom?" (set by hand)":""} \xB7 ${this.entryDetail(l)}`:o("net.not_mapped")}</div></div>
            ${s.learn&&!m?d`<button class="action" @click=${()=>this.editing={device:e.id,command:p,value:l?.action?.command??l?.action?.service??""}}>${o("net.set")}</button>
                ${l?d`<button class="action danger" @click=${()=>this.clear(e,p)}>${o("codes.clear")}</button>`:u}`:u}
          </div>
          ${m?d`<div class="row">
                <label class="field grow" style="margin:0">${o("net.command",{entity:n})}
                  <input .value=${this.editing.value} placeholder=${e.remote_entity?"input keyevent 3":"media_player.toggle"}
                    @input=${g=>this.editing={...this.editing,value:g.target.value}} /></label>
                <button class="action" @click=${()=>this.editing=null}>${o("cancel")}</button>
                <button class="action primary" ?disabled=${!this.editing.value.trim()} @click=${()=>this.saveNetwork(e)}>${o("save")}</button>
              </div>`:u}`})}
      </div>
      ${s.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(e)}>${o("device.delete")}</button></div>`:u}`}renderDevice(e){let t=this.room.permissions,s=this.allCommands(e),n=s.filter(l=>e.commands[l]).length,a=s.filter(l=>!e.commands[l]),p=this.open===e.id;return d`<div class="list">
      <div class="row" @click=${()=>this.open=p?null:e.id} style="cursor:pointer">
        <ha-icon .icon=${"mdi:"+{tv:"television",soundbar:"soundbar",av_receiver:"audio-video",streamer:"cast",projector:"projector",fan:"fan"}[e.type]||"mdi:remote"}></ha-icon>
        <div class="grow">${e.name}<div class="sub">${D(e.type)} · ${e.backend==="network"?o("net.from",{entity:e.remote_entity??e.entity_id??""}):e.transmitter??o("device.none")}</div></div>
        <span class="pill ${a.length?"warn":"ok"}">${n}/${s.length}</span>
      </div>
      ${p&&e.backend==="network"?this.renderNetwork(e,s):u}
      ${p&&e.backend!=="network"?d`
          ${t.edit?d`<label class="field">${o("device.transmitter")}
                <select @change=${l=>this.updateDevice(e,{transmitter:l.target.value})}>
                  ${this.transmitters.filter(l=>l.role==="emitter").map(l=>d`<option value=${l.entity_id} ?selected=${l.entity_id===e.transmitter}>${l.name}</option>`)}
                </select></label>
              <label class="field">${o("device.fallback")}
                <select @change=${l=>this.updateDevice(e,{fallback_transmitter:l.target.value||null})}>
                  <option value="">${o("device.none")}</option>
                  ${this.transmitters.filter(l=>l.role==="emitter").map(l=>d`<option value=${l.entity_id} ?selected=${l.entity_id===e.fallback_transmitter}>${l.name}</option>`)}
                </select></label>`:u}
          ${e.code_set?d`<div class="note">${o("device.bound_to")}: ${e.code_set.name} (${e.code_set.licence})</div>`:u}
          ${t.learn?d`<div class="actions-row">
                <button class="action primary" ?disabled=${!a.length} @click=${()=>k(this,"ua-open-learn",{deviceId:e.id,commands:a})}>${o("codes.guided")} (${a.length})</button>
                <button class="action" @click=${()=>k(this,"ua-open-library",{deviceId:e.id})}>${o("codes.library")}</button>
                <button class="action" @click=${()=>k(this,"ua-open-train",{deviceId:e.id})}>${o("codes.train")}</button>
                <button class="action" @click=${()=>k(this,"ua-open-paste",{deviceId:e.id,command:""})}>+ ${o("codes.paste")}</button>
              </div>`:u}
          <div>
            ${s.map(l=>{let m=e.commands[l];return d`<div class="row">
                <div class="grow">${S(l)}<div class="sub">${m?`${this.sourceLabel(m.source)}${m.label?` \xB7 ${m.label}`:""}`:o("device.missing")}</div></div>
                ${t.learn?d`${e.transmitter?.startsWith("remote.")?d`<button class="action" @click=${()=>k(this,"ua-open-learn",{deviceId:e.id,commands:[l]})}>${o("codes.learn")}</button>`:u}
                    <button class="action" @click=${()=>k(this,"ua-open-paste",{deviceId:e.id,command:l})}>${o("codes.paste")}</button>
                    ${m?d`<button class="action danger" @click=${()=>this.clear(e,l)}>${o("codes.clear")}</button>`:u}`:u}
              </div>`})}
          </div>
          ${t.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(e)}>${o("device.delete")}</button></div>`:u}`:u}
    </div>`}async updateDevice(e,t){await this.api.updateDevice(e.id,t),k(this,"ua-changed")}async clear(e,t){await this.api.clearCode(e.id,t),k(this,"ua-changed")}async removeDevice(e){await this.api.deleteDevice(e.id),this.open=null,k(this,"ua-changed")}render(){let e=this.room.setup?.devices??[];return d`
      ${e.map(t=>this.renderDevice(t))}
      ${this.room.permissions.edit?d`<div class="actions-row"><button class="action primary" @click=${()=>k(this,"ua-open-add")}>+ ${o("device.add")}</button></div>`:u}`}};R.styles=O,c([v({attribute:!1})],R.prototype,"api",2),c([v({attribute:!1})],R.prototype,"room",2),c([v({attribute:!1})],R.prototype,"transmitters",2),c([v({attribute:!1})],R.prototype,"deviceCommands",2),c([h()],R.prototype,"open",2),c([h()],R.prototype,"editing",2),R=c([_("ua-devices-panel")],R);var C=class extends w{constructor(){super(...arguments);this.transmitters=[];this.templates=[];this.actions=[];this.dirtyActions=!1}willUpdate(e){e.has("room")&&!this.dirtyActions&&(this.actions=structuredClone(this.room.actions??[]))}async save(e){await this.api.updateRoom(this.room.area_id,e),k(this,"ua-changed")}renderRoles(){let e=this.room.setup,t=e.devices;return d`<h3>${o("roles.title")}</h3>
      <div class="note">${o("roles.note")}</div>
      <div class="list">
        ${Tt.map(s=>d`<div class="row">
          <div class="grow">${G(s)}</div>
          <select style="max-width:55%" @change=${n=>this.save({roles:{...e.role_overrides,[s]:n.target.value||null}})}>
            <option value="" ?selected=${!e.role_overrides[s]}>${o("roles.auto")}${this.room.roles[s]?` (${t.find(n=>n.id===this.room.roles[s])?.name??"action"})`:""}</option>
            ${t.map(n=>d`<option value=${n.id} ?selected=${e.role_overrides[s]===n.id}>${n.name}</option>`)}
            <option value="off" ?selected=${e.role_overrides[s]==="off"}>${o("roles.off")}</option>
            ${s==="power"?this.room.actions.map(n=>d`<option value=${"action:"+n.id} ?selected=${e.role_overrides[s]==="action:"+n.id}>${n.name}</option>`):u}
          </select>
        </div>`)}
      </div>`}renderActions(){let e=this.room.setup.devices,t=s=>{this.actions=s,this.dirtyActions=!0};return d`<h3>${o("actions.title")}</h3>
      ${this.actions.map((s,n)=>d`<div class="list" style="padding:8px 10px">
        <label class="field">${o("actions.name")}<input .value=${s.name} @input=${a=>{s.name=a.target.value,t([...this.actions])}} /></label>
        ${s.steps.map((a,p)=>d`<div class="row">
          ${a.type==="command"?d`<select @change=${l=>{a.device_id=l.target.value,t([...this.actions])}}>
                  ${e.map(l=>d`<option value=${l.id} ?selected=${l.id===a.device_id}>${l.name}</option>`)}</select>
                <input .value=${a.command??""} placeholder="power" @input=${l=>{a.command=l.target.value,t([...this.actions])}} />`:a.type==="service"?d`<input .value=${a.service??""} placeholder="scene.turn_on" @input=${l=>{a.service=l.target.value,t([...this.actions])}} />
                  <input .value=${a.data?JSON.stringify(a.data):""} placeholder='{"entity_id": "scene.movie"}' @change=${l=>{try{a.data=JSON.parse(l.target.value||"{}"),t([...this.actions])}catch{}}} />`:d`<input type="number" .value=${String(a.ms??500)} @input=${l=>{a.ms=Number(l.target.value),t([...this.actions])}} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${o("delete")} @click=${()=>{s.steps.splice(p,1),t([...this.actions])}}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
        </div>`)}
        <div class="actions-row">
          <button class="action" @click=${()=>{s.steps.push({type:"command",device_id:e[0]?.id,command:"power"}),t([...this.actions])}}>${o("actions.add_command")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"service",service:"",data:{}}),t([...this.actions])}}>${o("actions.add_service")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"delay",ms:500}),t([...this.actions])}}>${o("actions.add_delay")}</button>
          <button class="action danger" @click=${()=>{this.actions.splice(n,1),t([...this.actions])}}>${o("delete")}</button>
        </div>
      </div>`)}
      <div class="actions-row">
        <button class="action" @click=${()=>t([...this.actions,{id:"",name:"All on",icon:"mdi:power",steps:[]}])}>+ ${o("actions.add")}</button>
        <button class="action primary" ?disabled=${!this.dirtyActions} @click=${async()=>{await this.save({actions:this.actions.map(s=>({...s,id:s.id||void 0}))}),this.dirtyActions=!1}}>${o("save")}</button>
      </div>`}renderReceivers(){let e=new Set(this.room.setup.receivers);return d`<h3>${o("receivers.title")}</h3>
      <div class="list">
        ${this.transmitters.filter(t=>t.role==="receiver").map(t=>d`<div class="row">
          <div class="grow">${t.name}<div class="sub">${t.area_name??""}</div></div>
          <input type="checkbox" style="width:auto" .checked=${e.has(t.entity_id)} @change=${s=>{let n=s.target.checked,a=[...e].filter(p=>p!==t.entity_id);n&&a.push(t.entity_id),this.save({receivers:a})}} />
        </div>`)}
      </div>`}renderPermissions(){let e=this.room.setup.room_permissions,t=s=>d`<div class="row">
      <div class="grow">${o(`perms.${s}`)}</div>
      <select style="max-width:55%" @change=${n=>this.save({permissions:{...e,[s]:{mode:n.target.value,users:e[s]?.users??[]}}})}>
        ${["inherit","admins","everyone","selected"].map(n=>d`<option value=${n} ?selected=${(e[s]?.mode??"inherit")===n}>${o(`perms.${n}`)}</option>`)}
      </select></div>`;return d`<h3>${o("perms.title")}</h3><div class="list">${t("learn")}${t("edit")}</div>`}render(){return!this.room.setup||!this.room.permissions.edit?d``:d`${this.renderRoles()}${this.renderActions()}${this.renderReceivers()}
      <h3>${o("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${e=>this.save({default_template:e.target.value||null})}>
          ${this.templates.filter(e=>e.owner===null).map(e=>d`<option value=${e.id} ?selected=${e.id===(this.room.setup.default_template??"builtin:full")}>${e.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin?this.renderPermissions():u}`}};C.styles=O,c([v({attribute:!1})],C.prototype,"api",2),c([v({attribute:!1})],C.prototype,"room",2),c([v({attribute:!1})],C.prototype,"transmitters",2),c([v({attribute:!1})],C.prototype,"templates",2),c([h()],C.prototype,"actions",2),c([h()],C.prototype,"dirtyActions",2),C=c([_("ua-room-panel")],C);var x=class extends w{constructor(){super(...arguments);this.path="www/tv_soundbar_remote_dashboard.yaml";this.stateEntity="input_text.ir_remote_state";this.yaml="";this.preview=null;this.message=""}data(){return this.yaml?{dashboard_yaml:this.yaml,state_entity:this.stateEntity}:{dashboard_path:this.path,state_entity:this.stateEntity}}render(){return d`<h3>${o("migrate.title")}</h3>
      <div class="note">Reads the old button-card dashboard and its learned-state helper. Nothing old is changed; codes stay in the Broadlink and are sent by name.</div>
      <label class="field">${o("migrate.path")}<input .value=${this.path} @input=${e=>this.path=e.target.value} /></label>
      <details><summary class="note">…or paste the dashboard YAML</summary>
        <textarea .value=${this.yaml} @input=${e=>this.yaml=e.target.value}></textarea>
      </details>
      <label class="field">${o("migrate.state")}<input .value=${this.stateEntity} @input=${e=>this.stateEntity=e.target.value} /></label>
      <div class="actions-row">
        <button class="action" @click=${async()=>{this.message="";try{this.preview=await this.api.migratePreview(this.data())}catch(e){this.message=e.message}}}>${o("migrate.preview")}</button>
        <button class="action primary" ?disabled=${!this.preview} @click=${async()=>{try{await this.api.migrateRun({...this.data(),area_id:this.room.area_id}),this.message=o("migrate.done"),k(this,"ua-changed")}catch(e){this.message=e.message}}}>${o("migrate.run")}</button>
      </div>
      ${this.message?d`<div class="note">${this.message}</div>`:u}
      ${this.preview?.devices.map(e=>d`<div class="list">
        <div class="row"><div class="grow"><b>${e.device}</b> · ${D(e.type)}<div class="sub">${e.remote_entity} · ${o("migrate.learned",{learned:e.commands.filter(t=>t.learned).length,total:e.commands.length})}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${e.commands.map(t=>d`<span class="pill ${t.learned?"ok":"warn"}">${S(t.command)}</span>`)}</div>
      </div>`)}`}};x.styles=O,c([v({attribute:!1})],x.prototype,"api",2),c([v({attribute:!1})],x.prototype,"room",2),c([h()],x.prototype,"path",2),c([h()],x.prototype,"stateEntity",2),c([h()],x.prototype,"yaml",2),c([h()],x.prototype,"preview",2),c([h()],x.prototype,"message",2),x=c([_("ua-import-panel")],x);var B=class extends w{constructor(){super();this.narrow=!1;this.card=document.createElement("remote-ua-card"),this.card.setConfig({type:"custom:remote-ua-card"})}willUpdate(e){e.has("hass")&&this.hass&&(this.card.hass=this.hass)}toggleMenu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){return d`
      <div class="toolbar">
        ${this.narrow?d`<button class="menu" aria-label="Sidebar" @click=${this.toggleMenu}>${f("mdi:menu")}</button>`:d`<span style="width:4px"></span>`}
        <div>${this.panel?.config?.title??"Remote"}</div>
      </div>
      <div class="scroller"><div class="content">${this.card}</div></div>`}};B.styles=Z`
    /* The panel scrolls itself, under a fixed toolbar, like HA's own pages. */
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      height: 100dvh;
      background: var(--primary-background-color, #fafafa);
      color: var(--primary-text-color, #212121);
    }
    .toolbar {
      flex: none;
      display: flex;
      align-items: center;
      gap: 8px;
      height: var(--header-height, 56px);
      padding: 0 12px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color, #03a9f4));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
      font-size: 20px;
      font-weight: 400;
      padding-top: env(safe-area-inset-top);
    }
    .menu {
      background: none;
      border: 0;
      color: inherit;
      padding: 8px;
      border-radius: 50%;
      cursor: pointer;
      display: inline-flex;
    }
    .scroller {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color: var(--scrollbar-thumb-color, rgba(127, 127, 127, 0.5)) transparent;
    }
    .scroller::-webkit-scrollbar { width: 6px; }
    .scroller::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb-color, rgba(127, 127, 127, 0.5)); border-radius: 3px; }
    .menu:hover { background: rgba(127, 127, 127, 0.16); }
    .content {
      max-width: 520px;
      margin: 0 auto;
      padding: 12px 8px calc(16px + env(safe-area-inset-bottom));
    }
  `,c([v({attribute:!1})],B.prototype,"hass",2),c([v({type:Boolean})],B.prototype,"narrow",2),c([v({attribute:!1})],B.prototype,"panel",2),B=c([_("remote-ua-panel")],B);var At="0.2.6",Rt=400,Qe=300,Ct=400,Ze=10,It=300,Ce="remote_ua.pinned_room";function Mt(){try{return window.localStorage.getItem(Ce)}catch{return null}}function Lt(r){try{r?window.localStorage.setItem(Ce,r):window.localStorage.removeItem(Ce)}catch{}}var $=class extends w{constructor(){super(...arguments);this.config={type:"custom:remote-ua-card"};this.tab="room";this.editing=!1;this.editTab="layout";this.learnMode=!1;this.dialog=null;this.transmitters=[];this.heard=null;this.toast="";this.flash=null;this.draft=null;this.templateName="";this.templateShared=!1;this.pinned=Mt();this.denied=!1;this.found=null;this.repeatRun=0;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.lastScroll=-1/0;this.watched=new WeakSet}static getStubConfig(){return{}}setConfig(e){this.config={...e}}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:10}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.api&&this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),this.unsubEvents?.(),this.unsubEvents=void 0,this.endGesture()}willUpdate(e){e.has("hass")&&this.hass&&(this.api?this.api.setHass(this.hass):(this.api=new ve(this.hass),this.refresh(),this.subscribe()))}async subscribe(){if(!(!this.api||this.unsubEvents))try{this.unsubEvents=await this.api.subscribe(e=>{e.type==="changed"&&(!e.area_id||e.area_id===this.areaId)&&this.loadRoom(),e.type==="remote_heard"&&(this.heard=e)})}catch{}}async refresh(){if(!this.api)return;try{this.overview=await this.api.overview(),this.denied=!1}catch(n){if(n.code==="unauthorized"){this.denied=!0;return}this.showToast(n.message);return}let e=this.overview.rooms,t=this.config.room??this.pinned??void 0;if(this.guess=void 0,!t)try{this.guess=await this.api.guess()}catch{}let s=t??this.guess?.area_id??this.areaId??this.overview.user.last_room??e.find(n=>n.configured)?.area_id??e[0]?.area_id;this.areaId=e.some(n=>n.area_id===s)?s:e[0]?.area_id,await this.loadRoom()}async loadRoom(){if(!this.api||!this.areaId)return;let e=await this.api.room(this.areaId);if(this.room=e,this.tab!=="room"&&!e.devices.some(t=>t.id===this.tab)&&(this.tab="room"),(e.permissions.edit||e.permissions.learn)&&!this.transmitters.length&&(this.transmitters=await this.api.transmitters()),!e.permissions.edit&&!e.permissions.learn&&(this.learnMode=!1),this.found=null,e.permissions.edit)try{this.found=await this.api.suggestions(e.area_id)}catch{}}async addFound(e){if(!(!this.api||!this.room))try{let t=e.kind==="broadlink"?await this.api.createDevice(this.room.area_id,{name:e.name,device_type:e.type,backend:"broadlink",transmitter:e.remote_entity,broadlink_device:e.broadlink_device,import_learned:!0}):await this.api.createDevice(this.room.area_id,{name:e.name,device_type:e.type,backend:"network",entity_id:e.entity_id});this.showToast(o("found.added",{name:e.name,count:t.commands})),await this.refresh()}catch(t){this.showToast(t.message)}}renderFound(){let e=this.found??[];return d`<div class="found">
      <h3>${o("found.title")}</h3>
      <div class="note">${o("found.note")}</div>
      <div class="list">
        ${e.map(t=>d`<div class="row" data-found=${t.kind==="broadlink"?`${t.remote_entity}:${t.broadlink_device}`:t.entity_id}>
          ${f(t.kind==="broadlink"?"mdi:remote":"mdi:lan")}
          <div class="grow">${t.name}
            <div class="note">${t.kind==="broadlink"?o("found.learned",{count:t.learned??0,remote:t.remote_entity??""}):o("found.network")}${t.here||!t.area_name?"":` \xB7 ${o("found.in",{room:t.area_name})}`}</div>
          </div>
          <button class="action primary" @click=${()=>this.addFound(t)}>${o("found.add")}</button>
        </div>`)}
      </div>
      <div class="actions-row"><button class="action" @click=${()=>{this.editing=!0,this.editTab="devices",this.openAdd()}}>${o("found.other")}</button></div>
    </div>`}async pickRoom(e){this.areaId=e,this.tab="room",this.draft=null,this.guess=void 0,await this.api?.updateUser({last_room:e,manual:!0}),await this.loadRoom()}showToast(e){this.toast=e,window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast="",3500)}handlers(){return{learnMode:this.learnMode,flash:this.flash,down:(e,t)=>this.pointerDown(e,t),move:e=>this.pointerMove(e),up:e=>this.pointerUp(e),cancel:e=>this.pointerCancel(e),activate:e=>this.fire(e,void 0,!1)}}pointerDown(e,t){if(t.button!==0)return;this.endGesture();let s=t.currentTarget,n=s.getBoundingClientRect().top,a={button:e,el:s,pointerId:t.pointerId,x:t.clientX,y:t.clientY,fired:!1,top:n};if(t.pointerType==="mouse"){this.gesture=a,a.fired=!0,this.fire(e,s,!0);return}this.watchScroll(t),!(performance.now()-this.lastScroll<It)&&(this.gesture=a,a.holdTimer=window.setTimeout(()=>{if(this.gesture===a){if(this.moved(a)){this.endGesture();return}a.fired=!0,this.fire(e,s,!0,!1)}},Ct))}watchScroll(e){let t=()=>{this.lastScroll=performance.now(),this.gesture&&this.endGesture()};for(let s of[...e.composedPath(),window])this.watched.has(s)||s!==window&&!(s instanceof HTMLElement)||(this.watched.add(s),s.addEventListener("scroll",t,{passive:!0}))}moved(e){return Math.abs(e.el.getBoundingClientRect().top-e.top)>Ze/2}pointerMove(e){let t=this.gesture;!t||t.pointerId!==e.pointerId||e.pointerType==="mouse"||Math.hypot(e.clientX-t.x,e.clientY-t.y)>Ze&&this.endGesture()}pointerUp(e){let t=this.gesture;!t||t.pointerId!==e.pointerId||(!t.fired&&!this.moved(t)&&this.fire(t.button,t.el,!1),this.endGesture())}pointerCancel(e){this.gesture?.pointerId===e.pointerId&&this.endGesture()}endGesture(){let e=this.gesture;e&&(window.clearTimeout(e.holdTimer),e.fired&&e.el.classList.remove("pressed")),this.gesture=void 0,this.stopRepeat()}fire(e,t,s,n=!0){if(!this.api||!this.room)return;if(e.action_id){this.api.runAction(this.room.area_id,e.action_id).catch(g=>this.showToast(g.message)),this.blink(t);return}if(!e.device_id||!e.command)return;if(this.learnMode){this.dialog={kind:"learn",deviceId:e.device_id,commands:[e.command]};return}if(!e.available)return;let a=()=>this.api.send(e.device_id,e.command).catch(g=>{this.stopRepeat(),this.showToast(g.message)});this.stopRepeat();let p=a();if(navigator.vibrate?.(10),!s||!t){this.blink(t);return}t.classList.add("pressed");let l=this.repeatRun,m=(g,b,E)=>{g.then(()=>{if(l!==this.repeatRun)return;let I=Math.max(0,E-(performance.now()-b));this.repeatTimer=window.setTimeout(()=>m(a(),performance.now(),Qe),I)})};m(p,performance.now(),n?Rt:Qe)}blink(e){e&&(e.classList.add("pressed"),window.setTimeout(()=>{this.gesture?.el!==e&&e.classList.remove("pressed")},150))}stopRepeat(){this.repeatRun++,this.repeatTimer!==void 0&&(window.clearTimeout(this.repeatTimer),this.repeatTimer=void 0)}get layoutDraft(){return this.draft??structuredClone(this.room?.layout??{sections:[]})}editSection(e,t){let s=this.layoutDraft;t(s.sections[e],s.sections),this.draft={sections:[...s.sections]}}sectionName(e){return e.actions?G("actions"):e.role?G(e.role):this.room?.devices.find(t=>t.id===e.device_id)?.name??e.title??e.id}async saveLayout(){!this.api||!this.room||!this.draft||(await this.api.saveLayout(this.room.area_id,this.draft),this.draft=null,this.showToast(o("layout.saved")),await this.refresh())}async saveDefaultLayout(){if(!(!this.api||!this.room))try{await this.api.saveDefaultLayout(this.room.area_id,this.layoutDraft),this.draft=null,this.showToast(o("layout.saved_default")),await this.refresh()}catch(e){this.showToast(e.message)}}async saveTemplate(){if(!(!this.api||!this.room))try{let e=await this.api.saveTemplate({name:this.templateName,kind:this.room.template.kind==="room"?"room":"role",shared:this.templateShared,area_id:this.room.area_id,layout:this.layoutDraft});await this.api.chooseTemplate(this.room.area_id,e.id),this.templateName="",this.draft=null,await this.refresh()}catch(e){this.showToast(e.message)}}renderLayoutEditor(){let e=this.room,t=this.layoutDraft,s=(this.overview?.templates??[]).filter(n=>n.kind!=="room"||n.area_id===e.area_id);return d`
      <label class="field">${o("layout.template")}
        <select @change=${async n=>{await this.api.chooseTemplate(e.area_id,n.target.value),this.draft=null,await this.loadRoom()}}>
          ${s.map(n=>d`<option value=${n.id} ?selected=${n.id===e.template.id}>${n.name}${n.owner===null?"":" (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${e.template.shared?o("layout.following"):o("layout.mine")}</div>
      <div class="list">
        ${t.sections.map((n,a)=>d`<div class="row" data-layout-row=${n.id}>
          <div class="grow" style=${n.hidden?"opacity:.45":""}>${this.sectionName(n)}${n.hidden?d` <span class="pill">${o("layout.hidden")}</span>`:u}</div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${a===0} @click=${()=>this.editSection(a,(p,l)=>l.splice(a-1,0,...l.splice(a,1)))}>${f("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("layout.down")} ?disabled=${a===t.sections.length-1} @click=${()=>this.editSection(a,(p,l)=>l.splice(a+1,0,...l.splice(a,1)))}>${f("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${n.hidden?o("layout.show"):o("layout.hide")} @click=${()=>this.editSection(a,p=>p.hidden=!p.hidden)}>${f(n.hidden?"mdi:eye-off":"mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${o("layout.save")}</button>
        ${e.permissions.edit?d`<button class="action" @click=${this.saveDefaultLayout}>${o("layout.save_default")}</button>`:u}
      </div>
      <h3>${o("layout.save_template")}</h3>
      <label class="field">${o("device.name")}<input .value=${this.templateName} @input=${n=>this.templateName=n.target.value} /></label>
      ${e.permissions.edit?d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${n=>this.templateShared=n.target.checked} />${o("layout.shared")}</label>`:u}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${o("save")}</button></div>
      ${this.renderMe()}`}async updateMe(e){await this.api?.updateUser(e),this.overview=await this.api.overview()}renderMe(){let e=this.overview.user,t=this.room,s=this.guess,n=s?.area_sensors??[];return d`<h3>${o("me.title")}</h3>
      ${s?.room?d`<div class="note">${o("me.now",{room:s.room,level:s.guess.level})}</div>`:u}
      <label class="field">${o("me.hold")}
        <select data-field="hold" @change=${a=>this.updateMe({hold:a.target.value})}>
          ${["guess_on_open","guess_after","sticky"].map(a=>d`<option value=${a} ?selected=${a===e.hold}>${o(`hold.${a}`)}</option>`)}
        </select></label>
      ${e.hold==="guess_after"?d`<label class="field">${o("me.minutes")}<input type="number" min="1" .value=${String(e.hold_minutes)}
            @change=${a=>this.updateMe({hold_minutes:Number(a.target.value)||10})} /></label>`:u}
      ${n.length?d`<label class="field">${o("me.sensor")}
            <select @change=${a=>this.updateMe({area_entity:a.target.value||null})}>
              <option value="">${o("me.sensor_auto")}</option>
              ${n.map(a=>d`<option value=${a} ?selected=${a===e.area_entity}>${a}</option>`)}
            </select></label>`:u}
      ${this.config.room?u:d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.pinned===t.area_id}
              @change=${a=>{this.pinned=a.target.checked?t.area_id:null,Lt(this.pinned)}} />${o("me.pin",{room:t.name??""})}</label>
            <div class="note">${o("me.pin_note")}</div>`}`}renderHeader(){let e=this.overview?.rooms??[],t=this.room,s=l=>l.configured||l.candidates||l.area_id===this.areaId,n=e.filter(s),a=e.filter(l=>!s(l)),p=t&&(t.permissions.edit||t.permissions.learn);return d`<div class="header">
      ${this.config.room||this.pinned?d`<div class="grow" style="flex:1;font-size:16px">${this.config.title??t?.name??""}${this.pinned&&!this.config.room?d` ${f("mdi:pin")}`:u}</div>`:d`<div class="rooms ${this.guess?.prominent?"prominent":""}" role="tablist" aria-label=${o("room.pick")}>
            ${n.map(l=>d`<button class="chip ${l.area_id===this.areaId?"on":""} ${l.configured?"":"dim"}"
              role="tab" aria-selected=${l.area_id===this.areaId} title=${l.name} @click=${()=>this.pickRoom(l.area_id)}>${this.guess?.applied&&l.area_id===this.areaId?f("mdi:map-marker"):u}${l.name}</button>`)}
            ${a.length?d`<select class="chip more" aria-label=${o("rooms.more")} @change=${l=>{let m=l.target.value;m&&this.pickRoom(m)}}>
                  <option value="" selected>${o("rooms.more")}</option>
                  ${a.map(l=>d`<option value=${l.area_id}>${l.name}</option>`)}
                </select>`:u}
          </div>`}
      ${p&&t?.permissions.learn?d`<button class="icon-btn ${this.learnMode?"on":""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${()=>this.learnMode=!this.learnMode}>${f("mdi:school")}</button>`:u}
      <button class="icon-btn ${this.editing?"on":""}" title=${this.editing?o("edit.done"):o("edit.open")}
        aria-pressed=${this.editing} @click=${()=>{this.editing=!this.editing,this.draft=null}}>${f(this.editing?"mdi:check":"mdi:pencil")}</button>
    </div>`}renderRemote(){let e=this.room,t=this.handlers();if(!e.devices.length&&!e.actions.length)return this.found?.length?this.renderFound():d`<div class="empty">${e.permissions.edit?o("room.empty_can_edit"):o("room.empty")}</div>`;let s=d`<div class="tabs">
      <button class="tab ${this.tab==="room"?"on":""}" @click=${()=>this.tab="room"}>${f("mdi:sofa")}${o("tab.room")}</button>
      ${e.devices.map(a=>d`<button class="tab ${this.tab===a.id?"on":""}" @click=${()=>this.tab=a.id}>${f(a.icon)}${a.name}</button>`)}
    </div>`,n=this.tab==="room"?e.sections:e.devices.find(a=>a.id===this.tab)?.remote??[];return d`${s}${this.tab==="room"?this.renderFocus():u}${Je(n,t)}`}renderFocus(){let e=this.room,t=e.focus;return!t||t.options.length<2?u:d`<div class="focus" role="radiogroup" aria-label=${o("focus.label")}>
      <span class="focus-label">${o("focus.label")}</span>
      ${t.options.map(s=>{let n=e.devices.find(p=>p.id===s),a=s===t.device_id;return d`<button class="chip ${a?"on":""}" role="radio" aria-checked=${a}
          @click=${async()=>{a||!this.api||(await this.api.setFocus(e.area_id,s),await this.loadRoom())}}>${f(n?.icon??"mdi:television")}${n?.name??s}</button>`})}
    </div>`}renderEdit(){let e=this.room,t=[["layout",o("edit.layout"),!0],["devices",o("edit.devices"),e.permissions.edit||e.permissions.learn],["room",o("edit.room"),e.permissions.edit],["import",o("edit.import"),e.permissions.admin]],s=Object.fromEntries(Object.entries(this.overview?.device_types??{}).map(([n,a])=>[n,a.commands]));return d`<div class="panel">
      ${this.found?.length&&e.devices.length?this.renderFound():u}
      <div class="tabs">${t.filter(([,,n])=>n).map(([n,a])=>d`<button class="tab ${this.editTab===n?"on":""}" @click=${()=>this.editTab=n}>${a}</button>`)}</div>
      ${this.editTab==="layout"?this.renderLayoutEditor():u}
      ${this.editTab==="devices"?d`<ua-devices-panel .api=${this.api} .room=${e} .transmitters=${this.transmitters} .deviceCommands=${s}></ua-devices-panel>`:u}
      ${this.editTab==="room"?d`<ua-room-panel .api=${this.api} .room=${e} .transmitters=${this.transmitters} .templates=${this.overview?.templates??[]}></ua-room-panel>`:u}
      ${this.editTab==="import"?d`<ua-import-panel .api=${this.api} .room=${e}></ua-import-panel>`:u}
    </div>`}renderDialog(){let e=this.dialog,t=this.room;if(!e||!t)return u;let s="deviceId"in e?t.setup?.devices.find(a=>a.id===e.deviceId):void 0,n={api:this.api,room:t,transmitters:this.transmitters};switch(e.kind){case"add":return d`<ua-add-device .api=${n.api} .room=${t} .transmitters=${this.transmitters} .suggestions=${e.suggestions}></ua-add-device>`;case"learn":return s?d`<ua-learn .api=${n.api} .room=${t} .transmitters=${this.transmitters} .device=${s} .commands=${e.commands}></ua-learn>`:u;case"paste":return s?d`<ua-paste .api=${n.api} .room=${t} .device=${s} .command=${e.command}></ua-paste>`:u;case"library":return s?d`<ua-library .api=${n.api} .room=${t} .device=${s}></ua-library>`:u;case"train":return s?d`<ua-train .api=${n.api} .room=${t} .transmitters=${this.transmitters} .device=${s}></ua-train>`:u}}async openAdd(){if(!this.api||!this.room)return;let e=[];try{e=await this.api.suggestions(this.room.area_id)}catch{}this.dialog={kind:"add",suggestions:e}}missingFor(e){return this.room?.devices.find(t=>t.id===e)?.missing??[]}render(){return this.denied?d`<ha-card><div class="empty denied">${f("mdi:lock")}<div>${o("access.denied")}</div></div></ha-card>`:this.room?d`<ha-card
      @ua-changed=${()=>{this.loadRoom()}}
      @ua-dialog-closed=${e=>{this.dialog=null,e.detail?.changed&&this.loadRoom()}}
      @ua-open-add=${()=>{this.openAdd()}}
      @ua-open-learn=${e=>this.dialog={kind:"learn",deviceId:e.detail.deviceId,commands:e.detail.commands??this.missingFor(e.detail.deviceId)}}
      @ua-open-paste=${e=>this.dialog={kind:"paste",deviceId:e.detail.deviceId,command:e.detail.command}}
      @ua-open-library=${e=>this.dialog={kind:"library",deviceId:e.detail.deviceId}}
      @ua-open-train=${e=>this.dialog={kind:"train",deviceId:e.detail.deviceId}}
    >
      ${this.guess?.prominent&&!this.pinned&&!this.config.room?d`<div class="banner unsure">${f("mdi:map-marker-question")}<span class="grow">${o("guess.unsure")}</span></div>
          ${this.guess.area_sensors.length&&!this.guess.signals.bermuda_entity?d`<label class="field phone">${o("guess.phone")}
                <select @change=${async e=>{let t=e.target.value;t&&(await this.updateMe({area_entity:t}),await this.refresh())}}>
                  <option value="">${o("guess.phone_none")}</option>
                  ${this.guess.area_sensors.map(e=>d`<option value=${e}>${this.hass?.states?.[e]?.attributes?.friendly_name??e}</option>`)}
                </select></label>`:u}`:u}
      ${this.renderHeader()}
      ${this.heard?d`<div class="banner"><span class="grow">${o("heard.banner",{room:this.heard.room,protocol:this.heard.protocol})}</span>
            <button class="action primary" @click=${async()=>{await this.pickRoom(this.heard.area_id),this.heard=null,this.editing=!0,this.openAdd()}}>${o("heard.setup")}</button>
            <button class="action" @click=${()=>this.heard=null}>${o("heard.dismiss")}</button></div>`:u}
      ${this.renderRemote()}
      ${this.editing?this.renderEdit():u}
      ${this.toast?d`<div class="toast" role="status">${this.toast}</div>`:u}
      ${this.renderDialog()}
    </ha-card>`:d`<ha-card><div class="empty">…</div></ha-card>`}};$.styles=O,c([v({attribute:!1})],$.prototype,"hass",2),c([h()],$.prototype,"config",2),c([h()],$.prototype,"overview",2),c([h()],$.prototype,"room",2),c([h()],$.prototype,"areaId",2),c([h()],$.prototype,"tab",2),c([h()],$.prototype,"editing",2),c([h()],$.prototype,"editTab",2),c([h()],$.prototype,"learnMode",2),c([h()],$.prototype,"dialog",2),c([h()],$.prototype,"transmitters",2),c([h()],$.prototype,"heard",2),c([h()],$.prototype,"toast",2),c([h()],$.prototype,"flash",2),c([h()],$.prototype,"draft",2),c([h()],$.prototype,"templateName",2),c([h()],$.prototype,"templateShared",2),c([h()],$.prototype,"guess",2),c([h()],$.prototype,"pinned",2),c([h()],$.prototype,"denied",2),c([h()],$.prototype,"found",2),$=c([_("remote-ua-card")],$);window.customCards=window.customCards??[];window.customCards.some(r=>r.type==="remote-ua-card")||window.customCards.push({type:"remote-ua-card",name:"Universal Remote",description:"A remote for the room you are in.",preview:!1});console.info(`%c REMOTE-UA-CARD %c ${At} `,"background:#03a9f4;color:#fff","");export{$ as RemoteUaCard};
