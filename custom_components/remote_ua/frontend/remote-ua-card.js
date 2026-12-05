var et=Object.defineProperty;var tt=Object.getOwnPropertyDescriptor;var c=(n,t,e,i)=>{for(var s=i>1?void 0:i?tt(t,e):t,r=n.length-1,a;r>=0;r--)(a=n[r])&&(s=(i?a(t,e,s):a(s))||s);return i&&s&&et(t,e,s),s};var de=globalThis,le=de.ShadowRoot&&(de.ShadyCSS===void 0||de.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,fe=Symbol(),Le=new WeakMap,Q=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==fe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(le&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Le.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Le.set(e,t))}return t}toString(){return this.cssText}},Me=n=>new Q(typeof n=="string"?n:n+"",void 0,fe),Z=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((i,s,r)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[r+1],n[0]);return new Q(e,n,fe)},Pe=(n,t)=>{if(le)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=de.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,n.appendChild(i)}},$e=le?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Me(e)})(n):n;var{is:it,defineProperty:st,getOwnPropertyDescriptor:rt,getOwnPropertyNames:nt,getOwnPropertySymbols:at,getPrototypeOf:ot}=Object,ce=globalThis,He=ce.trustedTypes,dt=He?He.emptyScript:"",lt=ce.reactiveElementPolyfillSupport,U=(n,t)=>n,ee={toAttribute(n,t){switch(t){case Boolean:n=n?dt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},ue=(n,t)=>!it(n,t),ze={attribute:!0,type:String,converter:ee,reflect:!1,useDefault:!1,hasChanged:ue};Symbol.metadata??=Symbol("metadata"),ce.litPropertyMetadata??=new WeakMap;var L=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ze){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&st(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:r}=rt(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let p=s?.call(this);r?.call(this,a),this.requestUpdate(t,p,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ze}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let t=ot(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,i=[...nt(e),...at(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift($e(s))}else t!==void 0&&e.push($e(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Pe(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:ee).toAttribute(e,i.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=i.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:ee;this._$Em=s;let p=a.fromAttribute(e,r.type);this[s]=p??this._$Ej?.get(s)??p,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??ue)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,r]of i){let{wrapped:a}=r,p=this[s];a!==!0||this._$AL.has(s)||p===void 0||this.C(s,void 0,r,p)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};L.elementStyles=[],L.shadowRootOptions={mode:"open"},L[U("elementProperties")]=new Map,L[U("finalized")]=new Map,lt?.({ReactiveElement:L}),(ce.reactiveElementVersions??=[]).push("2.1.2");var Se=globalThis,Ne=n=>n,pe=Se.trustedTypes,Oe=pe?pe.createPolicy("lit-html",{createHTML:n=>n}):void 0,Fe="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,We="?"+N,ct=`<${We}>`,F=document,ie=()=>F.createComment(""),se=n=>n===null||typeof n!="object"&&typeof n!="function",Te=Array.isArray,ut=n=>Te(n)||typeof n?.[Symbol.iterator]=="function",ye=`[ 	
\f\r]`,te=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,De=/-->/g,Ve=/>/g,j=RegExp(`>|${ye}(?:([^\\s"'>=/]+)(${ye}*=${ye}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Be=/'/g,je=/"/g,Ye=/^(?:script|style|textarea|title)$/i,Ae=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),d=Ae(1),Dt=Ae(2),Vt=Ae(3),W=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),qe=new WeakMap,q=F.createTreeWalker(F,129);function Ke(n,t){if(!Te(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Oe!==void 0?Oe.createHTML(t):t}var pt=(n,t)=>{let e=n.length-1,i=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=te;for(let p=0;p<e;p++){let l=n[p],m,g,b=-1,E=0;for(;E<l.length&&(a.lastIndex=E,g=a.exec(l),g!==null);)E=a.lastIndex,a===te?g[1]==="!--"?a=De:g[1]!==void 0?a=Ve:g[2]!==void 0?(Ye.test(g[2])&&(s=RegExp("</"+g[2],"g")),a=j):g[3]!==void 0&&(a=j):a===j?g[0]===">"?(a=s??te,b=-1):g[1]===void 0?b=-2:(b=a.lastIndex-g[2].length,m=g[1],a=g[3]===void 0?j:g[3]==='"'?je:Be):a===je||a===Be?a=j:a===De||a===Ve?a=te:(a=j,s=void 0);let I=a===j&&n[p+1].startsWith("/>")?" ":"";r+=a===te?l+ct:b>=0?(i.push(m),l.slice(0,b)+Fe+l.slice(b)+N+I):l+N+(b===-2?p:I)}return[Ke(n,r+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},re=class n{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,a=0,p=t.length-1,l=this.parts,[m,g]=pt(t,e);if(this.el=n.createElement(m,i),q.currentNode=this.el.content,e===2||e===3){let b=this.el.content.firstChild;b.replaceWith(...b.childNodes)}for(;(s=q.nextNode())!==null&&l.length<p;){if(s.nodeType===1){if(s.hasAttributes())for(let b of s.getAttributeNames())if(b.endsWith(Fe)){let E=g[a++],I=s.getAttribute(b).split(N),oe=/([.?@])?(.*)/.exec(E);l.push({type:1,index:r,name:oe[2],strings:I,ctor:oe[1]==="."?_e:oe[1]==="?"?xe:oe[1]==="@"?ke:J}),s.removeAttribute(b)}else b.startsWith(N)&&(l.push({type:6,index:r}),s.removeAttribute(b));if(Ye.test(s.tagName)){let b=s.textContent.split(N),E=b.length-1;if(E>0){s.textContent=pe?pe.emptyScript:"";for(let I=0;I<E;I++)s.append(b[I],ie()),q.nextNode(),l.push({type:2,index:++r});s.append(b[E],ie())}}}else if(s.nodeType===8)if(s.data===We)l.push({type:2,index:r});else{let b=-1;for(;(b=s.data.indexOf(N,b+1))!==-1;)l.push({type:7,index:r}),b+=N.length-1}r++}}static createElement(t,e){let i=F.createElement("template");return i.innerHTML=t,i}};function G(n,t,e=n,i){if(t===W)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,r=se(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(n),s._$AT(n,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=G(n,s._$AS(n,t.values),s,i)),t}var we=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??F).importNode(e,!0);q.currentNode=s;let r=q.nextNode(),a=0,p=0,l=i[0];for(;l!==void 0;){if(a===l.index){let m;l.type===2?m=new ne(r,r.nextSibling,this,t):l.type===1?m=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(m=new Ee(r,this,t)),this._$AV.push(m),l=i[++p]}a!==l?.index&&(r=q.nextNode(),a++)}return q.currentNode=F,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},ne=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=G(this,t,e),se(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==W&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ut(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&se(this._$AH)?this._$AA.nextSibling.data=t:this.T(F.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=re.createElement(Ke(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new we(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=qe.get(t.strings);return e===void 0&&qe.set(t.strings,e=new re(t)),e}k(t){Te(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let r of t)s===e.length?e.push(i=new n(this.O(ie()),this.O(ie()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Ne(t).nextSibling;Ne(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=u}_$AI(t,e=this,i,s){let r=this.strings,a=!1;if(r===void 0)t=G(this,t,e,0),a=!se(t)||t!==this._$AH&&t!==W,a&&(this._$AH=t);else{let p=t,l,m;for(t=r[0],l=0;l<r.length-1;l++)m=G(this,p[i+l],e,l),m===W&&(m=this._$AH[l]),a||=!se(m)||m!==this._$AH[l],m===u?t=u:t!==u&&(t+=(m??"")+r[l+1]),this._$AH[l]=m}a&&!s&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},_e=class extends J{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},xe=class extends J{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},ke=class extends J{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=G(this,t,e,0)??u)===W)return;let i=this._$AH,s=t===u&&i!==u||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==u&&(i===u||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Ee=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){G(this,t)}};var ht=Se.litHtmlPolyfillSupport;ht?.(re,ne),(Se.litHtmlVersions??=[]).push("3.3.3");var Ge=(n,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let r=e?.renderBefore??null;i._$litPart$=s=new ne(t.insertBefore(ie(),r),r,void 0,e??{})}return s._$AI(n),s};var Re=globalThis,w=class extends L{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ge(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};w._$litElement$=!0,w.finalized=!0,Re.litElementHydrateSupport?.({LitElement:w});var mt=Re.litElementPolyfillSupport;mt?.({LitElement:w});(Re.litElementVersions??=[]).push("4.2.2");var _=n=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(n,t)}):customElements.define(n,t)};var vt={attribute:!0,type:String,converter:ee,reflect:!1,hasChanged:ue},gt=(n=vt,t,e)=>{let{kind:i,metadata:s}=e,r=globalThis.litPropertyMetadata.get(s);if(r===void 0&&globalThis.litPropertyMetadata.set(s,r=new Map),i==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(e.name,n),i==="accessor"){let{name:a}=e;return{set(p){let l=t.get.call(this);t.set.call(this,p),this.requestUpdate(a,l,n,!0,p)},init(p){return p!==void 0&&this.C(a,void 0,n,p),p}}}if(i==="setter"){let{name:a}=e;return function(p){let l=this[a];t.call(this,p),this.requestUpdate(a,l,n,!0,p)}}throw Error("Unsupported decorator location: "+i)};function v(n){return(t,e)=>typeof e=="object"?gt(n,t,e):((i,s,r)=>{let a=s.hasOwnProperty(r);return s.constructor.createProperty(r,i),a?Object.getOwnPropertyDescriptor(s,r):void 0})(n,t,e)}function h(n){return v({...n,state:!0,attribute:!1})}var me="remote_ua",ve=class{constructor(t){this.hass=t;this.overview=()=>this.ws("overview");this.room=t=>this.ws("room",{area_id:t});this.suggestions=t=>this.ws("suggestions",{area_id:t});this.transmitters=()=>this.ws("transmitters");this.setFocus=(t,e)=>this.ws("room/focus",{area_id:t,device_id:e});this.updateUser=t=>this.ws("user/update",t);this.chooseTemplate=(t,e)=>this.ws("layout/choose",{area_id:t,template_id:e});this.saveLayout=(t,e)=>this.ws("layout/save",{area_id:t,layout:e});this.saveDefaultLayout=(t,e)=>this.ws("layout/save_default",{area_id:t,layout:e});this.saveTemplate=t=>this.ws("template/save",t);this.deleteTemplate=t=>this.ws("template/delete",{template_id:t});this.updateRoom=(t,e)=>this.ws("room/update",{area_id:t,...e});this.createDevice=(t,e)=>this.ws("device/create",{area_id:t,...e});this.guess=()=>this.ws("guess");this.setNetworkCommand=(t,e,i)=>this.ws("code/network",{device_id:t,command:e,action:i});this.updateDevice=(t,e)=>this.ws("device/update",{device_id:t,...e});this.deleteDevice=t=>this.ws("device/delete",{device_id:t});this.send=(t,e,i=!1)=>this.ws("send",{device_id:t,command:e,confirm:i});this.runAction=(t,e)=>this.ws("action/run",{area_id:t,action_id:e});this.pasteCode=(t,e,i,s="auto")=>this.ws("code/paste",{device_id:t,command:e,code:i,format:s});this.storeCode=(t,e,i)=>this.ws("code/store",{device_id:t,command:e,code:i});this.clearCode=(t,e)=>this.ws("code/clear",{device_id:t,command:e});this.learnBroadlink=(t,e)=>this.ws("learn/broadlink",{device_id:t,command:e});this.search=(t,e)=>this.ws("library/search",{query:t,category:e});this.importLibrary=t=>this.ws("library/import",t);this.identify=(t,e,i,s)=>this.ws("identify",{area_id:t,codes:e,brand:i,category:s});this.bind=(t,e,i=!1)=>this.ws("bind",{device_id:t,set_id:e,overwrite:i});this.sendCandidate=(t,e,i="power")=>this.ws("candidate/send",{device_id:t,set_id:e,command:i});this.migratePreview=t=>this.ws("migrate/preview",t);this.migrateRun=t=>this.ws("migrate/run",t)}setHass(t){this.hass=t}ws(t,e={}){return this.hass.callWS({type:`${me}/${t}`,...e})}capture(t,e,i){return this.hass.connection.subscribeMessage(i,{type:`${me}/capture`,area_id:t,receivers:e})}train(t,e){return this.hass.connection.subscribeMessage(e,{type:`${me}/train`,...t})}subscribe(t){return this.hass.connection.subscribeMessage(t,{type:`${me}/subscribe`})}};var O=Z`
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
`;var bt={"room.pick":"Room","focus.label":"Arrows and menus control","access.denied":"You don't have access to the remote. An admin can add you in Settings \u2192 Devices & services \u2192 Universal Remote \u2192 Configure.","room.empty":"Nothing is set up in this room yet.","room.empty_can_edit":"Nothing is set up in this room yet. Tap the pencil to add a device.","tab.room":"Room","edit.open":"Edit","edit.done":"Done","edit.layout":"Layout","edit.devices":"Devices","edit.room":"Room setup","edit.import":"Import","layout.template":"Layout","layout.following":"Following shared layout","layout.mine":"Your own layout","layout.hide":"Hide","layout.show":"Show","layout.up":"Move up","layout.down":"Move down","layout.save":"Save my layout","layout.save_template":"Save as template","layout.shared":"Share with everyone","layout.saved":"Saved. Only your remote changed.","layout.save_default":"Set default","layout.saved_default":"Saved as this room's default. Anyone who saved their own layout keeps it.","layout.hidden":"hidden","device.add":"Add device","device.name":"Name","device.type":"Type","device.transmitter":"Sends through","device.fallback":"Fallback transmitter","device.none":"None","device.delete":"Remove device","device.codes":"Buttons","device.learned":"learned","device.missing":"missing","device.suggested":"Found in this room","found.title":"Already in Home Assistant","found.note":"Devices in a room are set up there automatically. These have no room in Home Assistant yet, so pick which to add here. Learned Broadlink buttons come with them.","found.learned":"{count} learned on {remote}","found.network":"No IR needed","found.in":"in {room}","found.add":"Add","found.added":"{name} added with {count} buttons.","found.other":"Or set one up from scratch","rooms.more":"More rooms\u2026","guess.phone":"Which Bermuda sensor is your phone?","guess.phone_none":"Not listed","device.bound_to":"Code set","codes.learn":"Learn","codes.paste":"Paste","codes.clear":"Clear","codes.guided":"Learn missing buttons","codes.library":"Find codes","codes.train":"Auto-train","codes.paste_hint":"Raw timings, Pronto hex or Broadlink base64","wizard.title":"Add a device","wizard.next":"Next","wizard.back":"Back","wizard.cancel":"Cancel","wizard.finish":"Finish","wizard.press_power":"Point your remote at {receiver} and press Power.","wizard.press_more":"Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.","wizard.no_receiver":"This room has no receiver we can listen on, so search the library by brand instead.","wizard.brand":"Brand or model","wizard.search":"Search","wizard.looks_like":"Looks like {name}, matched {matched} of {of}.","wizard.test":"Test power","wizard.did_it_work":"Did the device react?","wizard.yes_bind":"Yes, use these codes","wizard.no_next":"No, try the next one","wizard.skip_learn":"Skip and learn buttons myself","wizard.bound":"{count} buttons set from {name}. {missing} still need learning.","wizard.heard":"Heard by the room's receiver.","wizard.not_heard":"The room's receiver did not hear it.","learn.title":"Learn {device}","learn.press":"Press {button} on your remote.","learn.broadlink_press":"The Broadlink is listening. Press {button} on your remote now.","learn.captured":"Captured {label}","learn.skip":"Skip","learn.done":"All buttons are set.","learn.retry":"Try again","train.title":"Auto-train","train.from":"Send with","train.to":"Teach","train.start":"Start","train.learned":"learned","train.not_heard":"not heard","train.failed":"failed","roles.title":"Who does what","roles.note":"Pick which device each part of the Room remote uses. Default: power and volume from the TV, arrows and menus from a streamer such as a Fire TV.","roles.auto":"Default","roles.off":"Off (hide it)","actions.title":"Room actions","actions.add":"Add action","actions.name":"Action name","actions.steps":"Steps","actions.add_command":"Press a button","actions.add_service":"Call an action","actions.add_delay":"Wait","perms.title":"Permissions in this room","perms.learn":"Learn codes","perms.edit":"Edit setup","perms.inherit":"Same as everywhere","perms.admins":"Admins only","perms.everyone":"Everyone","perms.selected":"Selected users","receivers.title":"Receivers","migrate.title":"Import the old remote","migrate.path":"Dashboard file (inside config)","migrate.state":"State helper","migrate.preview":"Preview","migrate.run":"Import into this room","migrate.learned":"{learned} of {total} buttons learned","migrate.done":"Imported. The old dashboard and helpers were not changed.","guess.unsure":"Not sure which room you're in. Pick one:","guess.guessed":"Guessed from {reasons}","reason.bermuda":"your phone's location","reason.presence":"presence sensors","reason.unifi":"your Wi-Fi access point","reason.only_occupied":"the only occupied room","me.title":"Room choice","me.hold":"When I open the remote","hold.guess_on_open":"Guess my room every time","hold.sticky":"Keep the room I picked","hold.guess_after":"Keep my pick for a while, then guess","me.minutes":"Minutes to keep my pick","me.sensor":"Phone location sensor","me.sensor_auto":"Automatic (from my person)","me.pin":"Keep this screen on {room}","me.pin_note":"For a wall tablet. Saved in this browser only.","me.now":"Now: {room} ({level})","net.from":"Controlled through {entity}","net.refresh":"Refresh buttons","net.apps":"Apps on the remote","net.set":"Set","net.command":"Command sent to {entity}","net.not_mapped":"not mapped","net.added":"{count} buttons set up from {name}. Nothing to learn.","wizard.no_transmitter_needed":"Controlled over the network, no IR transmitter needed.","heard.banner":"New remote heard in {room} ({protocol}). Set it up?","heard.setup":"Set up","heard.dismiss":"Not now","error.generic":"Something went wrong: {msg}","error.not_allowed":"You don't have permission for that.",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete"};function o(n,t={}){let e=bt[n]??n;for(let[i,s]of Object.entries(t))e=e.replaceAll(`{${i}}`,String(s));return e}var Je={power:"Power",input:"Input",home:"Home",menu:"Menu",up:"Up",down:"Down",left:"Left",right:"Right",ok:"OK",back:"Back",exit:"Exit",info:"Info",guide:"Guide",settings:"Settings",volume_up:"Vol +",volume_down:"Vol \u2212",mute:"Mute",channel_up:"Ch +",channel_down:"Ch \u2212",play_pause:"Play/Pause",stop:"Stop",rewind:"Rewind",fast_forward:"Forward",record:"Record",sound_mode:"Sound mode",bass_up:"Bass +",bass_down:"Bass \u2212",speed_up:"Faster",speed_down:"Slower",previous:"Previous",next:"Next",power_on:"On",power_off:"Off",oscillate:"Oscillate",timer:"Timer",mode:"Mode",light:"Light",focus_in:"Focus +",focus_out:"Focus \u2212",keystone_up:"Keystone +",keystone_down:"Keystone \u2212",blank:"Blank"};function S(n){if(Je[n])return Je[n];let t=/^num_(\d)$/.exec(n);return t?t[1]:n.replace(/_/g," ").replace(/^\w/,e=>e.toUpperCase())}var ft={power:"Power",input:"Input",navigation:"Navigation",volume:"Volume",channels:"Channels",playback:"Playback",menu:"Menu",numbers:"Numbers",apps:"Apps",more:"More",actions:"Actions"},Y=n=>ft[n]??n,$t={tv:"TV",soundbar:"Soundbar",av_receiver:"AV receiver",streamer:"Streamer",projector:"Projector",fan:"Fan",generic:"Other"},D=n=>$t[n]??n;function f(n){return d`<ha-icon .icon=${n}></ha-icon>`}function yt(n){return n.action_id?`a:${n.action_id}`:`${n.device_id}:${n.command}`}function M(n,t,e="",i){let s=!n.action_id&&!n.available,r=["btn",e,n.wide?"wide":"",s?t.learnMode?"learnable":"missing":"",n.command==="power"?"power":"",t.flash===yt(n)?"flash":""].join(" "),a=n.label||(n.command?S(n.command):""),p=n.command&&/^num_\d$/.test(n.command);return d`<button
    class=${r}
    title=${a}
    aria-label=${a}
    aria-disabled=${s&&!t.learnMode?"true":"false"}
    @pointerdown=${l=>t.down(n,l)}
    @pointermove=${l=>t.move(l)}
    @pointerup=${l=>t.up(l)}
    @pointerleave=${l=>t.cancel(l)}
    @pointercancel=${l=>t.cancel(l)}
    @click=${l=>{l.detail===0&&t.activate(n)}}
    @contextmenu=${l=>l.preventDefault()}
  >
    ${i??(p?d`<span class="num">${a}</span>`:d`${f(n.icon)}<span>${a}</span>`)}
  </button>`}function K(n,t){return n.find(e=>e.command===t)}function wt(n,t){let e=(s,r="")=>{let a=K(n.buttons,s);return a?M(a,t,r,f(a.icon)):d`<span></span>`},i=n.buttons.filter(s=>!["up","down","left","right","ok"].includes(s.command??""));return d`<div class="dpad">
      <span></span>${e("up")}<span></span>
      ${e("left")}${e("ok","ok")}${e("right")}
      <span></span>${e("down")}<span></span>
    </div>
    ${i.length?d`<div class="dpad-extra">${i.map(s=>M(s,t))}</div>`:u}`}function ae(n,t,e,i,s){let r=K(n.buttons,e),a=K(n.buttons,i);return!r&&!a?u:d`<div class="rocker">
    ${r?M(r,t,"",f(r.icon)):u}
    <div class="label">${s}</div>
    ${a?M(a,t,"",f(a.icon)):u}
  </div>`}var X={volume:["volume_up","volume_down","VOL"],channels:["channel_up","channel_down","CH"]};function Ce(n){let[t,e]=X[n.role??""]??["",""];return n.buttons.filter(i=>i.command!==t&&i.command!==e)}function _t(n,t){let[e,i,s]=X[n.role],r=Ce(n);return d`<div class="rockers ${r.length?"with-side":""}">
    ${ae(n,t,e,i,s)}
    ${r.length?d`<div class="grid side">${r.map(a=>M(a,t))}</div>`:u}
  </div>`}function xt(n,t,e){let i=[...Ce(n),...Ce(t)];return d`<div class="section" data-section=${n.id}>
    <div class="rockers pair ${i.length?"":"bare"}">
      ${ae(n,e,...X.volume)}
      ${i.length?d`<div class="grid ${i.length===1?"one":"two"}">${i.map(s=>M(s,e))}</div>`:u}
      ${ae(t,e,...X.channels)}
    </div>
  </div>`}var kt=new Set(["power","input","actions"]);function ge(n){return n.kind==="device"?`device:${n.id.split(":")[0]}`:"room"}function Et(n){return n.kind==="actions"?"actions":n.role??""}function Xe(n,t){let e=[],i=[],s="",r=()=>{i.length&&e.push(d`<div class="section" data-section="quick"><div class="grid">${i.map(p=>M(p,t))}</div></div>`),i=[]},a=new Set;for(let p of n){if(a.has(p.id))continue;let l=Et(p);if(kt.has(l)){s!==ge(p)&&r(),s=ge(p),i.push(...p.buttons);continue}if(r(),l==="volume"){let m=n.find(g=>g.role==="channels"&&ge(g)===ge(p)&&!a.has(g.id));if(m&&ae(p,t,...X.volume)!==u&&ae(m,t,...X.channels)!==u){a.add(m.id),e.push(xt(p,m,t));continue}}e.push(Tt(p,t))}return r(),e}function St(n,t){return d`<div class="grid">
    ${["num_1","num_2","num_3","num_4","num_5","num_6","num_7","num_8","num_9","","num_0",""].map(i=>{let s=i?K(n.buttons,i):void 0;return s?M(s,t):d`<span></span>`})}
  </div>`}function Tt(n,t,e=!0){let i=n.kind==="actions"?"actions":n.role,s=n.title||(i?Y(i):""),r;return i==="navigation"&&K(n.buttons,"up")?r=wt(n,t):i==="volume"&&(K(n.buttons,"volume_up")||K(n.buttons,"volume_down"))||i==="channels"?r=_t(n,t):i==="numbers"?r=St(n,t):r=d`<div class="grid">${n.buttons.map(a=>M(a,t))}</div>`,d`<div class="section" data-section=${n.id}>
    ${e&&s&&i!=="power"?d`<div class="section-title">${s}</div>`:u}
    ${r}
  </div>`}function T(n,t,e={}){n.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}function Qe(n){let t=n;return t?.code==="unauthorized"?o("error.not_allowed"):o("error.generic",{msg:t?.message??String(n)})}var A=class extends w{constructor(){super(...arguments);this.transmitters=[];this.error=""}static{this.styles=O}close(e=!1){T(this,"ua-dialog-closed",{changed:e})}receivers(){return this.room.setup?.receivers??[]}frame(e,i){return d`<div class="scrim" @click=${s=>s.target===s.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-label=${e}>
        <h2>${e}</h2>
        ${this.error?d`<div class="banner error">${this.error}</div>`:u}
        ${i}
      </div>
    </div>`}async guard(e){this.error="";try{await e()}catch(i){this.error=Qe(i)}}};c([v({attribute:!1})],A.prototype,"api",2),c([v({attribute:!1})],A.prototype,"room",2),c([v({attribute:!1})],A.prototype,"transmitters",2),c([h()],A.prototype,"error",2);var y=class extends A{constructor(){super(...arguments);this.suggestions=[];this.step="basics";this.name="";this.type="tv";this.transmitter="";this.entityId=null;this.deviceId="";this.captured=[];this.candidates=[];this.matchIndex=0;this.tested=null;this.query="";this.busy=!1;this.result="";this.network=!1;this.broadlinkDevice=null}connectedCallback(){super.connectedCallback();let e=this.emitters();this.transmitter=this.room.setup?.transmitters[0]??e[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}emitters(){return this.transmitters.filter(e=>e.role==="emitter")}async createDevice(){await this.guard(async()=>{let e=this.name||D(this.type);if(this.entityId){let r=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:"network",entity_id:this.entityId});this.deviceId=r.device_id,this.result=o("net.added",{count:r.commands,name:e}),this.network=!0,this.step="done",T(this,"ua-changed");return}if(this.broadlinkDevice){let r=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:"broadlink",transmitter:this.transmitter,broadlink_device:this.broadlinkDevice,import_learned:!0});this.deviceId=r.device_id,this.result=o("found.added",{name:e,count:r.commands}),this.step="done",T(this,"ua-changed");return}let i=this.transmitter.startsWith("infrared.")?"infrared":"broadlink",s=await this.api.createDevice(this.room.area_id,{name:e,device_type:this.type,backend:i,transmitter:this.transmitter||null});this.deviceId=s.device_id,this.step="identify",T(this,"ua-changed"),await this.listen()})}async listen(){let e=this.receivers();e.length&&(this.unsub=await this.api.capture(this.room.area_id,e,i=>{let s=this.captured[this.captured.length-1];s&&JSON.stringify(s.identity)===JSON.stringify(i.code.identity)&&i.code.identity||(this.captured=[...this.captured,i.code])}))}async identify(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.identify(this.room.area_id,this.captured,this.query||null,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async search(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.search(this.query,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async test(){let e=this.candidates[this.matchIndex];await this.guard(async()=>{this.tested=await this.api.sendCandidate(this.deviceId,e.id,"power")})}async bind(){let e=this.candidates[this.matchIndex];await this.guard(async()=>{let i=await this.api.bind(this.deviceId,e.id);this.result=o("wizard.bound",{count:i.bound.length,name:e.name,missing:i.missing.length}),this.step="done",T(this,"ua-changed")})}renderBasics(){return d`
      ${this.suggestions.length?d`<div class="note">${o("found.title")}</div>
            <div class="actions-row">
              ${this.suggestions.map(e=>{let i=e.kind==="broadlink"?this.broadlinkDevice===e.broadlink_device&&this.transmitter===e.remote_entity:this.entityId===e.entity_id;return d`<button class="chip ${i?"on":""}"
                  @click=${()=>{if(i){this.entityId=null,this.broadlinkDevice=null;return}this.name=e.name,this.type=e.type,e.kind==="broadlink"?(this.entityId=null,this.broadlinkDevice=e.broadlink_device??null,this.transmitter=e.remote_entity??this.transmitter):(this.broadlinkDevice=null,this.entityId=e.entity_id)}}>${e.name}${e.here||!e.area_name?"":` (${e.area_name})`}</button>`})}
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
      </div>`}renderIdentify(){let e=this.receivers(),i=this.transmitters.find(s=>s.entity_id===e[0])?.name??e[0];return d`
      ${e.length?d`<div class="big-prompt">
            <div class="pulse">${f("mdi:remote")}</div>
            ${this.captured.length?o("wizard.press_more",{count:this.captured.length}):o("wizard.press_power",{receiver:i})}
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
          </div>`;return this.frame(o("wizard.title"),e)}};c([v({attribute:!1})],y.prototype,"suggestions",2),c([h()],y.prototype,"step",2),c([h()],y.prototype,"name",2),c([h()],y.prototype,"type",2),c([h()],y.prototype,"transmitter",2),c([h()],y.prototype,"entityId",2),c([h()],y.prototype,"deviceId",2),c([h()],y.prototype,"captured",2),c([h()],y.prototype,"candidates",2),c([h()],y.prototype,"matchIndex",2),c([h()],y.prototype,"tested",2),c([h()],y.prototype,"query",2),c([h()],y.prototype,"busy",2),c([h()],y.prototype,"result",2),c([h()],y.prototype,"network",2),c([h()],y.prototype,"broadlinkDevice",2),y=c([_("ua-add-device")],y);var P=class extends A{constructor(){super(...arguments);this.commands=[];this.index=0;this.status="waiting";this.lastLabel="";this.learning=!1}connectedCallback(){super.connectedCallback(),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}get usesBroadlink(){return(this.device.transmitter??"").startsWith("remote.")&&!this.receivers().length}get current(){return this.commands[this.index]}async start(){if(this.usesBroadlink){this.learnBroadlink();return}await this.guard(async()=>{this.unsub=await this.api.capture(this.room.area_id,this.receivers(),e=>{this.onCode(e.code)})})}async onCode(e){let i=this.current;!i||this.status==="captured"||await this.guard(async()=>{await this.api.storeCode(this.device.id,i,e),this.lastLabel=e.label??"raw code",this.status="captured",T(this,"ua-changed"),setTimeout(()=>this.advance(),700)})}async learnBroadlink(){let e=this.current;if(!(!e||this.learning)){this.learning=!0,this.status="waiting";try{await this.api.learnBroadlink(this.device.id,e),this.status="captured",this.lastLabel="Broadlink",T(this,"ua-changed"),this.learning=!1,setTimeout(()=>this.advance(),700)}catch(i){this.learning=!1,this.status="failed",this.error=Qe(i)}}}advance(){this.index++,this.status="waiting",this.error="",this.usesBroadlink&&this.current&&this.learnBroadlink()}render(){let e=this.current,i=this.commands.length?Math.round(this.index/this.commands.length*100):100,s=e?d`<div class="progress"><div style="width:${i}%"></div></div>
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
      ${e?d`<label class="field">Button name<input .value=${this.name} @input=${i=>this.name=i.target.value} /></label>`:u}
      <label class="field">${o("codes.paste_hint")}
        <textarea .value=${this.text} @input=${i=>this.text=i.target.value}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text||e&&!this.name} @click=${()=>this.guard(async()=>{let i=this.command||this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_");await this.api.pasteCode(this.device.id,i,this.text),this.close(!0)})}>${o("save")}</button>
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
      <div class="actions-row"><button class="action" @click=${()=>this.close()}>${o("close")}</button></div>`)}async search(){this.busy=!0,await this.guard(async()=>{this.results=await this.api.search(this.query,this.device.type)}),this.busy=!1}};c([v({attribute:!1})],H.prototype,"device",2),c([h()],H.prototype,"query",2),c([h()],H.prototype,"results",2),c([h()],H.prototype,"busy",2),c([h()],H.prototype,"importText",2),H=c([_("ua-library")],H);var z=class extends A{constructor(){super(...arguments);this.source="";this.target="";this.steps=[];this.running=!1}connectedCallback(){super.connectedCallback(),this.source=this.device.transmitter??"";let e=this.transmitters.filter(i=>i.role==="receiver");this.target=e[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}async start(){let e=Object.keys(this.device.commands);this.steps=e.map(i=>({command:i,status:"waiting"})),this.running=!0,await this.guard(async()=>{this.unsub=await this.api.train({device_id:this.device.id,commands:e,source:this.source,target:this.target},i=>{i.type==="step"?this.steps=this.steps.map((s,r)=>r===i.index?{...s,status:String(i.status)}:s):i.type==="done"&&(this.running=!1,T(this,"ua-changed"))})})}render(){let e=(i,s,r)=>d`<select
      @change=${a=>r(a.target.value)}>
      ${this.transmitters.filter(i).map(a=>d`<option value=${a.entity_id} ?selected=${a.entity_id===s}>${a.name}</option>`)}
    </select>`;return this.frame(`${o("train.title")} \xB7 ${this.device.name}`,d`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${o("train.from")}${e(i=>i.role==="emitter",this.source,i=>this.source=i)}</label>
      <label class="field">${o("train.to")}${e(i=>i.role==="receiver"||i.kind==="broadlink",this.target,i=>this.target=i)}</label>
      <div class="list">
        ${this.steps.map(i=>d`<div class="row"><div class="grow">${S(i.command)}</div>
          <span class="pill ${i.status==="learned"?"ok":i.status==="waiting"||i.status==="running"?"":"warn"}">${o(`train.${i.status}`)===`train.${i.status}`?i.status:o(`train.${i.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
        <button class="action primary" ?disabled=${this.running||!this.source||!this.target} @click=${this.start}>${o("train.start")}</button>
      </div>`)}};c([v({attribute:!1})],z.prototype,"device",2),c([h()],z.prototype,"source",2),c([h()],z.prototype,"target",2),c([h()],z.prototype,"steps",2),c([h()],z.prototype,"running",2),z=c([_("ua-train")],z);function x(n,t,e={}){n.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}var At=["power","input","navigation","volume","channels","playback","menu","numbers","apps"],R=class extends w{constructor(){super(...arguments);this.transmitters=[];this.deviceCommands={};this.open=null;this.editing=null}allCommands(e){let s=[...this.deviceCommands[e.type]??[]];for(let r of[...e.extra_commands,...Object.keys(e.commands)])s.includes(r)||s.push(r);return[...s.filter(r=>!r.startsWith("app_")),...s.filter(r=>r.startsWith("app_"))]}sourceLabel(e){return{broadlink_named:"Broadlink",migrated:"imported",library:"library",captured:"captured",pasted:"pasted",trained:"trained",network:"network"}[e]??e}entryDetail(e){let i=e.action;return i?i.kind==="remote"||i.kind==="adb"?i.command??"":i.kind==="service"?`${i.service}${i.data?.source?` \xB7 ${i.data.source}`:""}`:i.kind==="remote_on"?"remote.turn_on":i.kind==="remote_off"?"remote.turn_off":i.kind:e.label??""}async saveNetwork(e){let i=this.editing;if(!i)return;let s=i.value.trim(),r=e.remote_entity&&!s.startsWith("media_player.")?{kind:"remote",command:s}:{kind:"service",service:s};await this.api.setNetworkCommand(e.id,i.command,r),this.editing=null,x(this,"ua-changed")}renderNetwork(e,i){let s=this.room.permissions,r=e.remote_entity??e.media_entity??e.entity_id??"",a=new Set(e.apps??[]);return d`
      ${s.edit?d`<div class="actions-row">
            <button class="action" @click=${()=>this.updateDevice(e,{refresh:!0})}>${f("mdi:refresh")} ${o("net.refresh")}</button>
          </div>
          ${e.app_sources?.length?d`<div class="note">${o("net.apps")}</div>
              <div class="actions-row" data-apps>
                ${e.app_sources.map(p=>d`<button class="chip ${a.has(p)?"on":""}" @click=${()=>{let l=e.app_sources.filter(m=>m===p?!a.has(p):a.has(m));this.updateDevice(e,{apps:l})}}>${p}</button>`)}
              </div>`:u}`:u}
      <div>
        ${i.map(p=>{let l=e.commands[p],m=this.editing?.device===e.id&&this.editing.command===p;return d`<div class="row" data-command=${p}>
            <div class="grow">${l?.label??S(p)}<div class="sub">${l?`${this.sourceLabel(l.source)}${l.custom?" (set by hand)":""} \xB7 ${this.entryDetail(l)}`:o("net.not_mapped")}</div></div>
            ${s.learn&&!m?d`<button class="action" @click=${()=>this.editing={device:e.id,command:p,value:l?.action?.command??l?.action?.service??""}}>${o("net.set")}</button>
                ${l?d`<button class="action danger" @click=${()=>this.clear(e,p)}>${o("codes.clear")}</button>`:u}`:u}
          </div>
          ${m?d`<div class="row">
                <label class="field grow" style="margin:0">${o("net.command",{entity:r})}
                  <input .value=${this.editing.value} placeholder=${e.remote_entity?"input keyevent 3":"media_player.toggle"}
                    @input=${g=>this.editing={...this.editing,value:g.target.value}} /></label>
                <button class="action" @click=${()=>this.editing=null}>${o("cancel")}</button>
                <button class="action primary" ?disabled=${!this.editing.value.trim()} @click=${()=>this.saveNetwork(e)}>${o("save")}</button>
              </div>`:u}`})}
      </div>
      ${s.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(e)}>${o("device.delete")}</button></div>`:u}`}renderDevice(e){let i=this.room.permissions,s=this.allCommands(e),r=s.filter(l=>e.commands[l]).length,a=s.filter(l=>!e.commands[l]),p=this.open===e.id;return d`<div class="list">
      <div class="row" @click=${()=>this.open=p?null:e.id} style="cursor:pointer">
        <ha-icon .icon=${"mdi:"+{tv:"television",soundbar:"soundbar",av_receiver:"audio-video",streamer:"cast",projector:"projector",fan:"fan"}[e.type]||"mdi:remote"}></ha-icon>
        <div class="grow">${e.name}<div class="sub">${D(e.type)} · ${e.backend==="network"?o("net.from",{entity:e.remote_entity??e.entity_id??""}):e.transmitter??o("device.none")}</div></div>
        <span class="pill ${a.length?"warn":"ok"}">${r}/${s.length}</span>
      </div>
      ${p&&e.backend==="network"?this.renderNetwork(e,s):u}
      ${p&&e.backend!=="network"?d`
          ${i.edit?d`<label class="field">${o("device.transmitter")}
                <select @change=${l=>this.updateDevice(e,{transmitter:l.target.value})}>
                  ${this.transmitters.filter(l=>l.role==="emitter").map(l=>d`<option value=${l.entity_id} ?selected=${l.entity_id===e.transmitter}>${l.name}</option>`)}
                </select></label>
              <label class="field">${o("device.fallback")}
                <select @change=${l=>this.updateDevice(e,{fallback_transmitter:l.target.value||null})}>
                  <option value="">${o("device.none")}</option>
                  ${this.transmitters.filter(l=>l.role==="emitter").map(l=>d`<option value=${l.entity_id} ?selected=${l.entity_id===e.fallback_transmitter}>${l.name}</option>`)}
                </select></label>`:u}
          ${e.code_set?d`<div class="note">${o("device.bound_to")}: ${e.code_set.name} (${e.code_set.licence})</div>`:u}
          ${i.learn?d`<div class="actions-row">
                <button class="action primary" ?disabled=${!a.length} @click=${()=>x(this,"ua-open-learn",{deviceId:e.id,commands:a})}>${o("codes.guided")} (${a.length})</button>
                <button class="action" @click=${()=>x(this,"ua-open-library",{deviceId:e.id})}>${o("codes.library")}</button>
                <button class="action" @click=${()=>x(this,"ua-open-train",{deviceId:e.id})}>${o("codes.train")}</button>
                <button class="action" @click=${()=>x(this,"ua-open-paste",{deviceId:e.id,command:""})}>+ ${o("codes.paste")}</button>
              </div>`:u}
          <div>
            ${s.map(l=>{let m=e.commands[l];return d`<div class="row">
                <div class="grow">${S(l)}<div class="sub">${m?`${this.sourceLabel(m.source)}${m.label?` \xB7 ${m.label}`:""}`:o("device.missing")}</div></div>
                ${i.learn?d`${e.transmitter?.startsWith("remote.")?d`<button class="action" @click=${()=>x(this,"ua-open-learn",{deviceId:e.id,commands:[l]})}>${o("codes.learn")}</button>`:u}
                    <button class="action" @click=${()=>x(this,"ua-open-paste",{deviceId:e.id,command:l})}>${o("codes.paste")}</button>
                    ${m?d`<button class="action danger" @click=${()=>this.clear(e,l)}>${o("codes.clear")}</button>`:u}`:u}
              </div>`})}
          </div>
          ${i.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(e)}>${o("device.delete")}</button></div>`:u}`:u}
    </div>`}async updateDevice(e,i){await this.api.updateDevice(e.id,i),x(this,"ua-changed")}async clear(e,i){await this.api.clearCode(e.id,i),x(this,"ua-changed")}async removeDevice(e){await this.api.deleteDevice(e.id),this.open=null,x(this,"ua-changed")}render(){let e=this.room.setup?.devices??[];return d`
      ${e.map(i=>this.renderDevice(i))}
      ${this.room.permissions.edit?d`<div class="actions-row"><button class="action primary" @click=${()=>x(this,"ua-open-add")}>+ ${o("device.add")}</button></div>`:u}`}};R.styles=O,c([v({attribute:!1})],R.prototype,"api",2),c([v({attribute:!1})],R.prototype,"room",2),c([v({attribute:!1})],R.prototype,"transmitters",2),c([v({attribute:!1})],R.prototype,"deviceCommands",2),c([h()],R.prototype,"open",2),c([h()],R.prototype,"editing",2),R=c([_("ua-devices-panel")],R);var C=class extends w{constructor(){super(...arguments);this.transmitters=[];this.templates=[];this.actions=[];this.dirtyActions=!1}willUpdate(e){e.has("room")&&!this.dirtyActions&&(this.actions=structuredClone(this.room.actions??[]))}async save(e){await this.api.updateRoom(this.room.area_id,e),x(this,"ua-changed")}renderRoles(){let e=this.room.setup,i=e.devices;return d`<h3>${o("roles.title")}</h3>
      <div class="note">${o("roles.note")}</div>
      <div class="list">
        ${At.map(s=>d`<div class="row">
          <div class="grow">${Y(s)}</div>
          <select style="max-width:55%" @change=${r=>this.save({roles:{...e.role_overrides,[s]:r.target.value||null}})}>
            <option value="" ?selected=${!e.role_overrides[s]}>${o("roles.auto")}${this.room.roles[s]?` (${i.find(r=>r.id===this.room.roles[s])?.name??"action"})`:""}</option>
            ${i.map(r=>d`<option value=${r.id} ?selected=${e.role_overrides[s]===r.id}>${r.name}</option>`)}
            <option value="off" ?selected=${e.role_overrides[s]==="off"}>${o("roles.off")}</option>
            ${s==="power"?this.room.actions.map(r=>d`<option value=${"action:"+r.id} ?selected=${e.role_overrides[s]==="action:"+r.id}>${r.name}</option>`):u}
          </select>
        </div>`)}
      </div>`}renderActions(){let e=this.room.setup.devices,i=s=>{this.actions=s,this.dirtyActions=!0};return d`<h3>${o("actions.title")}</h3>
      ${this.actions.map((s,r)=>d`<div class="list" style="padding:8px 10px">
        <label class="field">${o("actions.name")}<input .value=${s.name} @input=${a=>{s.name=a.target.value,i([...this.actions])}} /></label>
        ${s.steps.map((a,p)=>d`<div class="row">
          ${a.type==="command"?d`<select @change=${l=>{a.device_id=l.target.value,i([...this.actions])}}>
                  ${e.map(l=>d`<option value=${l.id} ?selected=${l.id===a.device_id}>${l.name}</option>`)}</select>
                <input .value=${a.command??""} placeholder="power" @input=${l=>{a.command=l.target.value,i([...this.actions])}} />`:a.type==="service"?d`<input .value=${a.service??""} placeholder="scene.turn_on" @input=${l=>{a.service=l.target.value,i([...this.actions])}} />
                  <input .value=${a.data?JSON.stringify(a.data):""} placeholder='{"entity_id": "scene.movie"}' @change=${l=>{try{a.data=JSON.parse(l.target.value||"{}"),i([...this.actions])}catch{}}} />`:d`<input type="number" .value=${String(a.ms??500)} @input=${l=>{a.ms=Number(l.target.value),i([...this.actions])}} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${o("delete")} @click=${()=>{s.steps.splice(p,1),i([...this.actions])}}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
        </div>`)}
        <div class="actions-row">
          <button class="action" @click=${()=>{s.steps.push({type:"command",device_id:e[0]?.id,command:"power"}),i([...this.actions])}}>${o("actions.add_command")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"service",service:"",data:{}}),i([...this.actions])}}>${o("actions.add_service")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"delay",ms:500}),i([...this.actions])}}>${o("actions.add_delay")}</button>
          <button class="action danger" @click=${()=>{this.actions.splice(r,1),i([...this.actions])}}>${o("delete")}</button>
        </div>
      </div>`)}
      <div class="actions-row">
        <button class="action" @click=${()=>i([...this.actions,{id:"",name:"All on",icon:"mdi:power",steps:[]}])}>+ ${o("actions.add")}</button>
        <button class="action primary" ?disabled=${!this.dirtyActions} @click=${async()=>{await this.save({actions:this.actions.map(s=>({...s,id:s.id||void 0}))}),this.dirtyActions=!1}}>${o("save")}</button>
      </div>`}renderReceivers(){let e=new Set(this.room.setup.receivers);return d`<h3>${o("receivers.title")}</h3>
      <div class="list">
        ${this.transmitters.filter(i=>i.role==="receiver").map(i=>d`<div class="row">
          <div class="grow">${i.name}<div class="sub">${i.area_name??""}</div></div>
          <input type="checkbox" style="width:auto" .checked=${e.has(i.entity_id)} @change=${s=>{let r=s.target.checked,a=[...e].filter(p=>p!==i.entity_id);r&&a.push(i.entity_id),this.save({receivers:a})}} />
        </div>`)}
      </div>`}renderPermissions(){let e=this.room.setup.room_permissions,i=s=>d`<div class="row">
      <div class="grow">${o(`perms.${s}`)}</div>
      <select style="max-width:55%" @change=${r=>this.save({permissions:{...e,[s]:{mode:r.target.value,users:e[s]?.users??[]}}})}>
        ${["inherit","admins","everyone","selected"].map(r=>d`<option value=${r} ?selected=${(e[s]?.mode??"inherit")===r}>${o(`perms.${r}`)}</option>`)}
      </select></div>`;return d`<h3>${o("perms.title")}</h3><div class="list">${i("learn")}${i("edit")}</div>`}render(){return!this.room.setup||!this.room.permissions.edit?d``:d`${this.renderRoles()}${this.renderActions()}${this.renderReceivers()}
      <h3>${o("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${e=>this.save({default_template:e.target.value||null})}>
          ${this.templates.filter(e=>e.owner===null).map(e=>d`<option value=${e.id} ?selected=${e.id===(this.room.setup.default_template??"builtin:full")}>${e.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin?this.renderPermissions():u}`}};C.styles=O,c([v({attribute:!1})],C.prototype,"api",2),c([v({attribute:!1})],C.prototype,"room",2),c([v({attribute:!1})],C.prototype,"transmitters",2),c([v({attribute:!1})],C.prototype,"templates",2),c([h()],C.prototype,"actions",2),c([h()],C.prototype,"dirtyActions",2),C=c([_("ua-room-panel")],C);var k=class extends w{constructor(){super(...arguments);this.path="www/tv_soundbar_remote_dashboard.yaml";this.stateEntity="input_text.ir_remote_state";this.yaml="";this.preview=null;this.message=""}data(){return this.yaml?{dashboard_yaml:this.yaml,state_entity:this.stateEntity}:{dashboard_path:this.path,state_entity:this.stateEntity}}render(){return d`<h3>${o("migrate.title")}</h3>
      <div class="note">Reads the old button-card dashboard and its learned-state helper. Nothing old is changed; codes stay in the Broadlink and are sent by name.</div>
      <label class="field">${o("migrate.path")}<input .value=${this.path} @input=${e=>this.path=e.target.value} /></label>
      <details><summary class="note">…or paste the dashboard YAML</summary>
        <textarea .value=${this.yaml} @input=${e=>this.yaml=e.target.value}></textarea>
      </details>
      <label class="field">${o("migrate.state")}<input .value=${this.stateEntity} @input=${e=>this.stateEntity=e.target.value} /></label>
      <div class="actions-row">
        <button class="action" @click=${async()=>{this.message="";try{this.preview=await this.api.migratePreview(this.data())}catch(e){this.message=e.message}}}>${o("migrate.preview")}</button>
        <button class="action primary" ?disabled=${!this.preview} @click=${async()=>{try{await this.api.migrateRun({...this.data(),area_id:this.room.area_id}),this.message=o("migrate.done"),x(this,"ua-changed")}catch(e){this.message=e.message}}}>${o("migrate.run")}</button>
      </div>
      ${this.message?d`<div class="note">${this.message}</div>`:u}
      ${this.preview?.devices.map(e=>d`<div class="list">
        <div class="row"><div class="grow"><b>${e.device}</b> · ${D(e.type)}<div class="sub">${e.remote_entity} · ${o("migrate.learned",{learned:e.commands.filter(i=>i.learned).length,total:e.commands.length})}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${e.commands.map(i=>d`<span class="pill ${i.learned?"ok":"warn"}">${S(i.command)}</span>`)}</div>
      </div>`)}`}};k.styles=O,c([v({attribute:!1})],k.prototype,"api",2),c([v({attribute:!1})],k.prototype,"room",2),c([h()],k.prototype,"path",2),c([h()],k.prototype,"stateEntity",2),c([h()],k.prototype,"yaml",2),c([h()],k.prototype,"preview",2),c([h()],k.prototype,"message",2),k=c([_("ua-import-panel")],k);var B=class extends w{constructor(){super();this.narrow=!1;this.card=document.createElement("remote-ua-card"),this.card.setConfig({type:"custom:remote-ua-card"})}willUpdate(e){e.has("hass")&&this.hass&&(this.card.hass=this.hass)}toggleMenu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){return d`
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
  `,c([v({attribute:!1})],B.prototype,"hass",2),c([v({type:Boolean})],B.prototype,"narrow",2),c([v({attribute:!1})],B.prototype,"panel",2),B=c([_("remote-ua-panel")],B);var Rt=new Set(["volume_up","volume_down","up","down","left","right","channel_up","channel_down","rewind","fast_forward","bass_up","bass_down","speed_up","speed_down","focus_in","focus_out","keystone_up","keystone_down"]);function Ze(n){return!n.action_id&&!!n.command&&Rt.has(n.command)}var be=class{constructor(t,e){this.host=t;this.cb=e;this.lastScroll=-1/0;this.watched=[];this.onScroll=()=>{this.lastScroll=performance.now(),this.end()}}attach(){let t=new Set(this.watched),e=[window,document];for(let i=this.host;i;i=i.parentNode??(i instanceof ShadowRoot?i.host:null))i instanceof Element&&e.push(i);for(let i of e)t.has(i)||(i.addEventListener("scroll",this.onScroll,{passive:!0,capture:!0}),this.watched.push(i))}detach(){for(let t of this.watched)t.removeEventListener("scroll",this.onScroll,{capture:!0});this.watched=[],this.end()}down(t,e){if(e.button!==0)return;this.end();let i=e.currentTarget;if(e.pointerType==="mouse"){let a=i.getBoundingClientRect();this.current={button:t,el:i,pointerId:e.pointerId,x:e.clientX,y:e.clientY,left:a.left,top:a.top,fired:!0},this.cb.fire(t,i,Ze(t),!1);return}if(this.attach(),performance.now()-this.lastScroll<350)return;let s=i.getBoundingClientRect(),r={button:t,el:i,pointerId:e.pointerId,x:e.clientX,y:e.clientY,left:s.left,top:s.top,fired:!1};this.current=r,Ze(t)&&(r.holdTimer=window.setTimeout(()=>{if(this.current===r){if(this.shifted(r))return this.end();r.fired=!0,this.cb.fire(t,i,!0,!0)}},1e3))}move(t){let e=this.current;!e||e.pointerId!==t.pointerId||t.pointerType==="mouse"||Math.hypot(t.clientX-e.x,t.clientY-e.y)>8&&this.end()}up(t){let e=this.current;!e||e.pointerId!==t.pointerId||(!e.fired&&t.pointerType!=="mouse"&&!this.shifted(e)&&Math.hypot(t.clientX-e.x,t.clientY-e.y)<=8&&this.cb.fire(e.button,e.el,!1,!0),this.end())}cancel(t){this.current?.pointerId===t.pointerId&&this.end()}end(){let t=this.current;this.current=void 0,t&&(window.clearTimeout(t.holdTimer),t.fired&&this.cb.stop(t.el))}shifted(t){let e=t.el.getBoundingClientRect();return Math.hypot(e.left-t.left,e.top-t.top)>8/2}};var Ct="0.2.7",It=1e3,Ue=300,Ie="remote_ua.pinned_room";function Lt(){try{return window.localStorage.getItem(Ie)}catch{return null}}function Mt(n){try{n?window.localStorage.setItem(Ie,n):window.localStorage.removeItem(Ie)}catch{}}var $=class extends w{constructor(){super(...arguments);this.config={type:"custom:remote-ua-card"};this.tab="room";this.editing=!1;this.editTab="layout";this.learnMode=!1;this.dialog=null;this.transmitters=[];this.heard=null;this.toast="";this.flash=null;this.draft=null;this.templateName="";this.templateShared=!1;this.pinned=Lt();this.denied=!1;this.found=null;this.repeatRun=0;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.presses=new be(this,{fire:(e,i,s,r)=>this.fire(e,i,s,!r),stop:e=>{this.stopRepeat(),e.classList.remove("pressed")}})}static getStubConfig(){return{}}setConfig(e){this.config={...e}}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:10}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.presses.attach(),this.api&&this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),this.unsubEvents?.(),this.unsubEvents=void 0,this.presses.detach()}willUpdate(e){e.has("hass")&&this.hass&&(this.api?this.api.setHass(this.hass):(this.api=new ve(this.hass),this.refresh(),this.subscribe()))}async subscribe(){if(!(!this.api||this.unsubEvents))try{this.unsubEvents=await this.api.subscribe(e=>{e.type==="changed"&&(!e.area_id||e.area_id===this.areaId)&&this.loadRoom(),e.type==="remote_heard"&&(this.heard=e)})}catch{}}async refresh(){if(!this.api)return;try{this.overview=await this.api.overview(),this.denied=!1}catch(r){if(r.code==="unauthorized"){this.denied=!0;return}this.showToast(r.message);return}let e=this.overview.rooms,i=this.config.room??this.pinned??void 0;if(this.guess=void 0,!i)try{this.guess=await this.api.guess()}catch{}let s=i??this.guess?.area_id??this.areaId??this.overview.user.last_room??e.find(r=>r.configured)?.area_id??e[0]?.area_id;this.areaId=e.some(r=>r.area_id===s)?s:e[0]?.area_id,await this.loadRoom()}async loadRoom(){if(!this.api||!this.areaId)return;let e=await this.api.room(this.areaId);if(this.room=e,this.tab!=="room"&&!e.devices.some(i=>i.id===this.tab)&&(this.tab="room"),(e.permissions.edit||e.permissions.learn)&&!this.transmitters.length&&(this.transmitters=await this.api.transmitters()),!e.permissions.edit&&!e.permissions.learn&&(this.learnMode=!1),this.found=null,e.permissions.edit)try{this.found=await this.api.suggestions(e.area_id)}catch{}}async addFound(e){if(!(!this.api||!this.room))try{let i=e.kind==="broadlink"?await this.api.createDevice(this.room.area_id,{name:e.name,device_type:e.type,backend:"broadlink",transmitter:e.remote_entity,broadlink_device:e.broadlink_device,import_learned:!0}):await this.api.createDevice(this.room.area_id,{name:e.name,device_type:e.type,backend:"network",entity_id:e.entity_id});this.showToast(o("found.added",{name:e.name,count:i.commands})),await this.refresh()}catch(i){this.showToast(i.message)}}renderFound(){let e=this.found??[];return d`<div class="found">
      <h3>${o("found.title")}</h3>
      <div class="note">${o("found.note")}</div>
      <div class="list">
        ${e.map(i=>d`<div class="row" data-found=${i.kind==="broadlink"?`${i.remote_entity}:${i.broadlink_device}`:i.entity_id}>
          ${f(i.kind==="broadlink"?"mdi:remote":"mdi:lan")}
          <div class="grow">${i.name}
            <div class="note">${i.kind==="broadlink"?o("found.learned",{count:i.learned??0,remote:i.remote_entity??""}):o("found.network")}${i.here||!i.area_name?"":` \xB7 ${o("found.in",{room:i.area_name})}`}</div>
          </div>
          <button class="action primary" @click=${()=>this.addFound(i)}>${o("found.add")}</button>
        </div>`)}
      </div>
      <div class="actions-row"><button class="action" @click=${()=>{this.editing=!0,this.editTab="devices",this.openAdd()}}>${o("found.other")}</button></div>
    </div>`}async pickRoom(e){this.areaId=e,this.tab="room",this.draft=null,this.guess=void 0,await this.api?.updateUser({last_room:e,manual:!0}),await this.loadRoom()}showToast(e){this.toast=e,window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast="",3500)}handlers(){return{learnMode:this.learnMode,flash:this.flash,down:(e,i)=>this.presses.down(e,i),move:e=>this.presses.move(e),up:e=>this.presses.up(e),cancel:e=>this.presses.cancel(e),activate:e=>this.fire(e,void 0,!1)}}fire(e,i,s,r=!0){if(!this.api||!this.room)return;if(e.action_id){this.api.runAction(this.room.area_id,e.action_id).catch(g=>this.showToast(g.message)),this.blink(i);return}if(!e.device_id||!e.command)return;if(this.learnMode){this.dialog={kind:"learn",deviceId:e.device_id,commands:[e.command]};return}if(!e.available)return;let a=()=>this.api.send(e.device_id,e.command).catch(g=>{this.stopRepeat(),this.showToast(g.message)});this.stopRepeat();let p=a();if(navigator.vibrate?.(10),!s||!i){this.blink(i);return}i.classList.add("pressed");let l=this.repeatRun,m=(g,b,E)=>{g.then(()=>{if(l!==this.repeatRun)return;let I=Math.max(0,E-(performance.now()-b));this.repeatTimer=window.setTimeout(()=>m(a(),performance.now(),Ue),I)})};m(p,performance.now(),r?It:Ue)}blink(e){e&&(e.classList.add("pressed"),window.setTimeout(()=>{e.classList.remove("pressed")},150))}stopRepeat(){this.repeatRun++,this.repeatTimer!==void 0&&(window.clearTimeout(this.repeatTimer),this.repeatTimer=void 0)}get layoutDraft(){return this.draft??structuredClone(this.room?.layout??{sections:[]})}editSection(e,i){let s=this.layoutDraft;i(s.sections[e],s.sections),this.draft={sections:[...s.sections]}}sectionName(e){return e.actions?Y("actions"):e.role?Y(e.role):this.room?.devices.find(i=>i.id===e.device_id)?.name??e.title??e.id}async saveLayout(){!this.api||!this.room||!this.draft||(await this.api.saveLayout(this.room.area_id,this.draft),this.draft=null,this.showToast(o("layout.saved")),await this.refresh())}async saveDefaultLayout(){if(!(!this.api||!this.room))try{await this.api.saveDefaultLayout(this.room.area_id,this.layoutDraft),this.draft=null,this.showToast(o("layout.saved_default")),await this.refresh()}catch(e){this.showToast(e.message)}}async saveTemplate(){if(!(!this.api||!this.room))try{let e=await this.api.saveTemplate({name:this.templateName,kind:this.room.template.kind==="room"?"room":"role",shared:this.templateShared,area_id:this.room.area_id,layout:this.layoutDraft});await this.api.chooseTemplate(this.room.area_id,e.id),this.templateName="",this.draft=null,await this.refresh()}catch(e){this.showToast(e.message)}}renderLayoutEditor(){let e=this.room,i=this.layoutDraft,s=(this.overview?.templates??[]).filter(r=>r.kind!=="room"||r.area_id===e.area_id);return d`
      <label class="field">${o("layout.template")}
        <select @change=${async r=>{await this.api.chooseTemplate(e.area_id,r.target.value),this.draft=null,await this.loadRoom()}}>
          ${s.map(r=>d`<option value=${r.id} ?selected=${r.id===e.template.id}>${r.name}${r.owner===null?"":" (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${e.template.shared?o("layout.following"):o("layout.mine")}</div>
      <div class="list">
        ${i.sections.map((r,a)=>d`<div class="row" data-layout-row=${r.id}>
          <div class="grow" style=${r.hidden?"opacity:.45":""}>${this.sectionName(r)}${r.hidden?d` <span class="pill">${o("layout.hidden")}</span>`:u}</div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${a===0} @click=${()=>this.editSection(a,(p,l)=>l.splice(a-1,0,...l.splice(a,1)))}>${f("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("layout.down")} ?disabled=${a===i.sections.length-1} @click=${()=>this.editSection(a,(p,l)=>l.splice(a+1,0,...l.splice(a,1)))}>${f("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${r.hidden?o("layout.show"):o("layout.hide")} @click=${()=>this.editSection(a,p=>p.hidden=!p.hidden)}>${f(r.hidden?"mdi:eye-off":"mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${o("layout.save")}</button>
        ${e.permissions.edit?d`<button class="action" @click=${this.saveDefaultLayout}>${o("layout.save_default")}</button>`:u}
      </div>
      <h3>${o("layout.save_template")}</h3>
      <label class="field">${o("device.name")}<input .value=${this.templateName} @input=${r=>this.templateName=r.target.value} /></label>
      ${e.permissions.edit?d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${r=>this.templateShared=r.target.checked} />${o("layout.shared")}</label>`:u}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${o("save")}</button></div>
      ${this.renderMe()}`}async updateMe(e){await this.api?.updateUser(e),this.overview=await this.api.overview()}renderMe(){let e=this.overview.user,i=this.room,s=this.guess,r=s?.area_sensors??[];return d`<h3>${o("me.title")}</h3>
      ${s?.room?d`<div class="note">${o("me.now",{room:s.room,level:s.guess.level})}</div>`:u}
      <label class="field">${o("me.hold")}
        <select data-field="hold" @change=${a=>this.updateMe({hold:a.target.value})}>
          ${["guess_on_open","guess_after","sticky"].map(a=>d`<option value=${a} ?selected=${a===e.hold}>${o(`hold.${a}`)}</option>`)}
        </select></label>
      ${e.hold==="guess_after"?d`<label class="field">${o("me.minutes")}<input type="number" min="1" .value=${String(e.hold_minutes)}
            @change=${a=>this.updateMe({hold_minutes:Number(a.target.value)||10})} /></label>`:u}
      ${r.length?d`<label class="field">${o("me.sensor")}
            <select @change=${a=>this.updateMe({area_entity:a.target.value||null})}>
              <option value="">${o("me.sensor_auto")}</option>
              ${r.map(a=>d`<option value=${a} ?selected=${a===e.area_entity}>${a}</option>`)}
            </select></label>`:u}
      ${this.config.room?u:d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.pinned===i.area_id}
              @change=${a=>{this.pinned=a.target.checked?i.area_id:null,Mt(this.pinned)}} />${o("me.pin",{room:i.name??""})}</label>
            <div class="note">${o("me.pin_note")}</div>`}`}renderHeader(){let e=this.overview?.rooms??[],i=this.room,s=l=>l.configured||l.candidates||l.area_id===this.areaId,r=e.filter(s),a=e.filter(l=>!s(l)),p=i&&(i.permissions.edit||i.permissions.learn);return d`<div class="header">
      ${this.config.room||this.pinned?d`<div class="grow" style="flex:1;font-size:16px">${this.config.title??i?.name??""}${this.pinned&&!this.config.room?d` ${f("mdi:pin")}`:u}</div>`:d`<div class="rooms ${this.guess?.prominent?"prominent":""}" role="tablist" aria-label=${o("room.pick")}>
            ${r.map(l=>d`<button class="chip ${l.area_id===this.areaId?"on":""} ${l.configured?"":"dim"}"
              role="tab" aria-selected=${l.area_id===this.areaId} title=${l.name} @click=${()=>this.pickRoom(l.area_id)}>${this.guess?.applied&&l.area_id===this.areaId?f("mdi:map-marker"):u}${l.name}</button>`)}
            ${a.length?d`<select class="chip more" aria-label=${o("rooms.more")} @change=${l=>{let m=l.target.value;m&&this.pickRoom(m)}}>
                  <option value="" selected>${o("rooms.more")}</option>
                  ${a.map(l=>d`<option value=${l.area_id}>${l.name}</option>`)}
                </select>`:u}
          </div>`}
      ${p&&i?.permissions.learn?d`<button class="icon-btn ${this.learnMode?"on":""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${()=>this.learnMode=!this.learnMode}>${f("mdi:school")}</button>`:u}
      <button class="icon-btn ${this.editing?"on":""}" title=${this.editing?o("edit.done"):o("edit.open")}
        aria-pressed=${this.editing} @click=${()=>{this.editing=!this.editing,this.draft=null}}>${f(this.editing?"mdi:check":"mdi:pencil")}</button>
    </div>`}renderRemote(){let e=this.room,i=this.handlers();if(!e.devices.length&&!e.actions.length)return this.found?.length?this.renderFound():d`<div class="empty">${e.permissions.edit?o("room.empty_can_edit"):o("room.empty")}</div>`;let s=d`<div class="tabs">
      <button class="tab ${this.tab==="room"?"on":""}" @click=${()=>this.tab="room"}>${f("mdi:sofa")}${o("tab.room")}</button>
      ${e.devices.map(a=>d`<button class="tab ${this.tab===a.id?"on":""}" @click=${()=>this.tab=a.id}>${f(a.icon)}${a.name}</button>`)}
    </div>`,r=this.tab==="room"?e.sections:e.devices.find(a=>a.id===this.tab)?.remote??[];return d`${s}${this.tab==="room"?this.renderFocus():u}${Xe(r,i)}`}renderFocus(){let e=this.room,i=e.focus;return!i||i.options.length<2?u:d`<div class="focus" role="radiogroup" aria-label=${o("focus.label")}>
      <span class="focus-label">${o("focus.label")}</span>
      ${i.options.map(s=>{let r=e.devices.find(p=>p.id===s),a=s===i.device_id;return d`<button class="chip ${a?"on":""}" role="radio" aria-checked=${a}
          @click=${async()=>{a||!this.api||(await this.api.setFocus(e.area_id,s),await this.loadRoom())}}>${f(r?.icon??"mdi:television")}${r?.name??s}</button>`})}
    </div>`}renderEdit(){let e=this.room,i=[["layout",o("edit.layout"),!0],["devices",o("edit.devices"),e.permissions.edit||e.permissions.learn],["room",o("edit.room"),e.permissions.edit],["import",o("edit.import"),e.permissions.admin]],s=Object.fromEntries(Object.entries(this.overview?.device_types??{}).map(([r,a])=>[r,a.commands]));return d`<div class="panel">
      ${this.found?.length&&e.devices.length?this.renderFound():u}
      <div class="tabs">${i.filter(([,,r])=>r).map(([r,a])=>d`<button class="tab ${this.editTab===r?"on":""}" @click=${()=>this.editTab=r}>${a}</button>`)}</div>
      ${this.editTab==="layout"?this.renderLayoutEditor():u}
      ${this.editTab==="devices"?d`<ua-devices-panel .api=${this.api} .room=${e} .transmitters=${this.transmitters} .deviceCommands=${s}></ua-devices-panel>`:u}
      ${this.editTab==="room"?d`<ua-room-panel .api=${this.api} .room=${e} .transmitters=${this.transmitters} .templates=${this.overview?.templates??[]}></ua-room-panel>`:u}
      ${this.editTab==="import"?d`<ua-import-panel .api=${this.api} .room=${e}></ua-import-panel>`:u}
    </div>`}renderDialog(){let e=this.dialog,i=this.room;if(!e||!i)return u;let s="deviceId"in e?i.setup?.devices.find(a=>a.id===e.deviceId):void 0,r={api:this.api,room:i,transmitters:this.transmitters};switch(e.kind){case"add":return d`<ua-add-device .api=${r.api} .room=${i} .transmitters=${this.transmitters} .suggestions=${e.suggestions}></ua-add-device>`;case"learn":return s?d`<ua-learn .api=${r.api} .room=${i} .transmitters=${this.transmitters} .device=${s} .commands=${e.commands}></ua-learn>`:u;case"paste":return s?d`<ua-paste .api=${r.api} .room=${i} .device=${s} .command=${e.command}></ua-paste>`:u;case"library":return s?d`<ua-library .api=${r.api} .room=${i} .device=${s}></ua-library>`:u;case"train":return s?d`<ua-train .api=${r.api} .room=${i} .transmitters=${this.transmitters} .device=${s}></ua-train>`:u}}async openAdd(){if(!this.api||!this.room)return;let e=[];try{e=await this.api.suggestions(this.room.area_id)}catch{}this.dialog={kind:"add",suggestions:e}}missingFor(e){return this.room?.devices.find(i=>i.id===e)?.missing??[]}render(){return this.denied?d`<ha-card><div class="empty denied">${f("mdi:lock")}<div>${o("access.denied")}</div></div></ha-card>`:this.room?d`<ha-card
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
                <select @change=${async e=>{let i=e.target.value;i&&(await this.updateMe({area_entity:i}),await this.refresh())}}>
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
    </ha-card>`:d`<ha-card><div class="empty">…</div></ha-card>`}};$.styles=O,c([v({attribute:!1})],$.prototype,"hass",2),c([h()],$.prototype,"config",2),c([h()],$.prototype,"overview",2),c([h()],$.prototype,"room",2),c([h()],$.prototype,"areaId",2),c([h()],$.prototype,"tab",2),c([h()],$.prototype,"editing",2),c([h()],$.prototype,"editTab",2),c([h()],$.prototype,"learnMode",2),c([h()],$.prototype,"dialog",2),c([h()],$.prototype,"transmitters",2),c([h()],$.prototype,"heard",2),c([h()],$.prototype,"toast",2),c([h()],$.prototype,"flash",2),c([h()],$.prototype,"draft",2),c([h()],$.prototype,"templateName",2),c([h()],$.prototype,"templateShared",2),c([h()],$.prototype,"guess",2),c([h()],$.prototype,"pinned",2),c([h()],$.prototype,"denied",2),c([h()],$.prototype,"found",2),$=c([_("remote-ua-card")],$);window.customCards=window.customCards??[];window.customCards.some(n=>n.type==="remote-ua-card")||window.customCards.push({type:"remote-ua-card",name:"Universal Remote",description:"A remote for the room you are in.",preview:!1});console.info(`%c REMOTE-UA-CARD %c ${Ct} `,"background:#03a9f4;color:#fff","");export{$ as RemoteUaCard};
