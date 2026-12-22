var oe=Object.defineProperty;var le=Object.getOwnPropertyDescriptor;var u=(r,i,t,e)=>{for(var s=e>1?void 0:e?le(i,t):i,n=r.length-1,a;n>=0;n--)(a=r[n])&&(s=(e?a(i,t,s):a(s))||s);return e&&s&&oe(i,t,s),s};var dt=globalThis,ct=dt.ShadowRoot&&(dt.ShadyCSS===void 0||dt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,yt=Symbol(),Ot=new WeakMap,U=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==yt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(ct&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=Ot.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&Ot.set(t,i))}return i}toString(){return this.cssText}},Nt=r=>new U(typeof r=="string"?r:r+"",void 0,yt),tt=(r,...i)=>{let t=r.length===1?r[0]:i.reduce((e,s,n)=>e+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new U(t,r,yt)},zt=(r,i)=>{if(ct)r.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),s=dt.litNonce;s!==void 0&&e.setAttribute("nonce",s),e.textContent=t.cssText,r.appendChild(e)}},wt=ct?r=>r:r=>r instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return Nt(t)})(r):r;var{is:de,defineProperty:ce,getOwnPropertyDescriptor:ue,getOwnPropertyNames:pe,getOwnPropertySymbols:he,getPrototypeOf:me}=Object,ut=globalThis,Dt=ut.trustedTypes,ve=Dt?Dt.emptyScript:"",ge=ut.reactiveElementPolyfillSupport,et=(r,i)=>r,it={toAttribute(r,i){switch(i){case Boolean:r=r?ve:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,i){let t=r;switch(i){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},pt=(r,i)=>!de(r,i),Bt={attribute:!0,type:String,converter:it,reflect:!1,useDefault:!1,hasChanged:pt};Symbol.metadata??=Symbol("metadata"),ut.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=Bt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&ce(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){let{get:s,set:n}=ue(this.prototype,i)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let d=s?.call(this);n?.call(this,a),this.requestUpdate(i,d,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Bt}static _$Ei(){if(this.hasOwnProperty(et("elementProperties")))return;let i=me(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(et("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(et("properties"))){let t=this.properties,e=[...pe(t),...he(t)];for(let s of e)this.createProperty(s,t[s])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let s of e)t.unshift(wt(s))}else i!==void 0&&t.push(wt(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return zt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){let n=(e.converter?.toAttribute!==void 0?e.converter:it).toAttribute(t,e.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,t){let e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){let n=e.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:it;this._$Em=s;let d=a.fromAttribute(t,n.type);this[s]=d??this._$Ej?.get(s)??d,this._$Em=null}}requestUpdate(i,t,e,s=!1,n){if(i!==void 0){let a=this.constructor;if(s===!1&&(n=this[i]),e??=a.getPropertyOptions(i),!((e.hasChanged??pt)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:n},a){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??t??this[i]),n!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[s,n]of e){let{wrapped:a}=n,d=this[s];a!==!0||this._$AL.has(s)||d===void 0||this.C(s,void 0,n,d)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[et("elementProperties")]=new Map,I[et("finalized")]=new Map,ge?.({ReactiveElement:I}),(ut.reactiveElementVersions??=[]).push("2.1.2");var At=globalThis,Ft=r=>r,ht=At.trustedTypes,jt=ht?ht.createPolicy("lit-html",{createHTML:r=>r}):void 0,Jt="$lit$",O=`lit$${Math.random().toFixed(9).slice(2)}$`,Xt="?"+O,fe=`<${Xt}>`,K=document,nt=()=>K.createComment(""),rt=r=>r===null||typeof r!="object"&&typeof r!="function",Rt=Array.isArray,be=r=>Rt(r)||typeof r?.[Symbol.iterator]=="function",_t=`[ 	
\f\r]`,st=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,qt=/-->/g,Kt=/>/g,j=RegExp(`>|${_t}(?:([^\\s"'>=/]+)(${_t}*=${_t}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Wt=/'/g,Yt=/"/g,Qt=/^(?:script|style|textarea|title)$/i,Lt=r=>(i,...t)=>({_$litType$:r,strings:i,values:t}),l=Lt(1),ei=Lt(2),ii=Lt(3),W=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Gt=new WeakMap,q=K.createTreeWalker(K,129);function Zt(r,i){if(!Rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return jt!==void 0?jt.createHTML(i):i}var $e=(r,i)=>{let t=r.length-1,e=[],s,n=i===2?"<svg>":i===3?"<math>":"",a=st;for(let d=0;d<t;d++){let c=r[d],h,v,f=-1,_=0;for(;_<c.length&&(a.lastIndex=_,v=a.exec(c),v!==null);)_=a.lastIndex,a===st?v[1]==="!--"?a=qt:v[1]!==void 0?a=Kt:v[2]!==void 0?(Qt.test(v[2])&&(s=RegExp("</"+v[2],"g")),a=j):v[3]!==void 0&&(a=j):a===j?v[0]===">"?(a=s??st,f=-1):v[1]===void 0?f=-2:(f=a.lastIndex-v[2].length,h=v[1],a=v[3]===void 0?j:v[3]==='"'?Yt:Wt):a===Yt||a===Wt?a=j:a===qt||a===Kt?a=st:(a=j,s=void 0);let S=a===j&&r[d+1].startsWith("/>")?" ":"";n+=a===st?c+fe:f>=0?(e.push(h),c.slice(0,f)+Jt+c.slice(f)+O+S):c+O+(f===-2?d:S)}return[Zt(r,n+(r[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},at=class r{constructor({strings:i,_$litType$:t},e){let s;this.parts=[];let n=0,a=0,d=i.length-1,c=this.parts,[h,v]=$e(i,t);if(this.el=r.createElement(h,e),q.currentNode=this.el.content,t===2||t===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(s=q.nextNode())!==null&&c.length<d;){if(s.nodeType===1){if(s.hasAttributes())for(let f of s.getAttributeNames())if(f.endsWith(Jt)){let _=v[a++],S=s.getAttribute(f).split(O),F=/([.?@])?(.*)/.exec(_);c.push({type:1,index:n,name:F[2],strings:S,ctor:F[1]==="."?xt:F[1]==="?"?Et:F[1]==="@"?St:Q}),s.removeAttribute(f)}else f.startsWith(O)&&(c.push({type:6,index:n}),s.removeAttribute(f));if(Qt.test(s.tagName)){let f=s.textContent.split(O),_=f.length-1;if(_>0){s.textContent=ht?ht.emptyScript:"";for(let S=0;S<_;S++)s.append(f[S],nt()),q.nextNode(),c.push({type:2,index:++n});s.append(f[_],nt())}}}else if(s.nodeType===8)if(s.data===Xt)c.push({type:2,index:n});else{let f=-1;for(;(f=s.data.indexOf(O,f+1))!==-1;)c.push({type:7,index:n}),f+=O.length-1}n++}}static createElement(i,t){let e=K.createElement("template");return e.innerHTML=i,e}};function X(r,i,t=r,e){if(i===W)return i;let s=e!==void 0?t._$Co?.[e]:t._$Cl,n=rt(i)?void 0:i._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,t,e)),e!==void 0?(t._$Co??=[])[e]=s:t._$Cl=s),s!==void 0&&(i=X(r,s._$AS(r,i.values),s,e)),i}var kt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,s=(i?.creationScope??K).importNode(t,!0);q.currentNode=s;let n=q.nextNode(),a=0,d=0,c=e[0];for(;c!==void 0;){if(a===c.index){let h;c.type===2?h=new ot(n,n.nextSibling,this,i):c.type===1?h=new c.ctor(n,c.name,c.strings,this,i):c.type===6&&(h=new Tt(n,this,i)),this._$AV.push(h),c=e[++d]}a!==c?.index&&(n=q.nextNode(),a++)}return q.currentNode=K,s}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},ot=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=X(this,i,t),rt(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==W&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):be(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&rt(this._$AH)?this._$AA.nextSibling.data=i:this.T(K.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,s=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=at.createElement(Zt(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new kt(s,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(i){let t=Gt.get(i.strings);return t===void 0&&Gt.set(i.strings,t=new at(i)),t}k(i){Rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,s=0;for(let n of i)s===t.length?t.push(e=new r(this.O(nt()),this.O(nt()),this,this.options)):e=t[s],e._$AI(n),s++;s<t.length&&(this._$AR(e&&e._$AB.nextSibling,s),t.length=s)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=Ft(i).nextSibling;Ft(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=t,this._$AM=s,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=p}_$AI(i,t=this,e,s){let n=this.strings,a=!1;if(n===void 0)i=X(this,i,t,0),a=!rt(i)||i!==this._$AH&&i!==W,a&&(this._$AH=i);else{let d=i,c,h;for(i=n[0],c=0;c<n.length-1;c++)h=X(this,d[e+c],t,c),h===W&&(h=this._$AH[c]),a||=!rt(h)||h!==this._$AH[c],h===p?i=p:i!==p&&(i+=(h??"")+n[c+1]),this._$AH[c]=h}a&&!s&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},xt=class extends Q{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Et=class extends Q{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},St=class extends Q{constructor(i,t,e,s,n){super(i,t,e,s,n),this.type=5}_$AI(i,t=this){if((i=X(this,i,t,0)??p)===W)return;let e=this._$AH,s=i===p&&e!==p||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,n=i!==p&&(e===p||s);s&&this.element.removeEventListener(this.name,this,e),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},Tt=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){X(this,i)}};var ye=At.litHtmlPolyfillSupport;ye?.(at,ot),(At.litHtmlVersions??=[]).push("3.3.3");var Ut=(r,i,t)=>{let e=t?.renderBefore??i,s=e._$litPart$;if(s===void 0){let n=t?.renderBefore??null;e._$litPart$=s=new ot(i.insertBefore(nt(),n),n,void 0,t??{})}return s._$AI(r),s};var Pt=globalThis,k=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ut(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};k._$litElement$=!0,k.finalized=!0,Pt.litElementHydrateSupport?.({LitElement:k});var we=Pt.litElementPolyfillSupport;we?.({LitElement:k});(Pt.litElementVersions??=[]).push("4.2.2");var x=r=>(i,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(r,i)}):customElements.define(r,i)};var _e={attribute:!0,type:String,converter:it,reflect:!1,hasChanged:pt},ke=(r=_e,i,t)=>{let{kind:e,metadata:s}=t,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),e==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(t.name,r),e==="accessor"){let{name:a}=t;return{set(d){let c=i.get.call(this);i.set.call(this,d),this.requestUpdate(a,c,r,!0,d)},init(d){return d!==void 0&&this.C(a,void 0,r,d),d}}}if(e==="setter"){let{name:a}=t;return function(d){let c=this[a];i.call(this,d),this.requestUpdate(a,c,r,!0,d)}}throw Error("Unsupported decorator location: "+e)};function b(r){return(i,t)=>typeof t=="object"?ke(r,i,t):((e,s,n)=>{let a=s.hasOwnProperty(n);return s.constructor.createProperty(n,e),a?Object.getOwnPropertyDescriptor(s,n):void 0})(r,i,t)}function m(r){return b({...r,state:!0,attribute:!1})}var vt="remote_ua",gt=class{constructor(i){this.hass=i;this.overview=()=>this.ws("overview");this.room=i=>this.ws("room",{area_id:i});this.suggestions=i=>this.ws("suggestions",{area_id:i});this.transmitters=()=>this.ws("transmitters");this.setFocus=(i,t)=>this.ws("room/focus",{area_id:i,device_id:t});this.updateUser=i=>this.ws("user/update",i);this.chooseTemplate=(i,t)=>this.ws("layout/choose",{area_id:i,template_id:t});this.saveLayout=(i,t)=>this.ws("layout/save",{area_id:i,layout:t});this.saveDefaultLayout=(i,t)=>this.ws("layout/save_default",{area_id:i,layout:t});this.saveTemplate=i=>this.ws("template/save",i);this.deleteTemplate=i=>this.ws("template/delete",{template_id:i});this.updateRoom=(i,t)=>this.ws("room/update",{area_id:i,...t});this.createDevice=(i,t)=>this.ws("device/create",{area_id:i,...t});this.guess=()=>this.ws("guess");this.setNetworkCommand=(i,t,e)=>this.ws("code/network",{device_id:i,command:t,action:e});this.updateDevice=(i,t)=>this.ws("device/update",{device_id:i,...t});this.deleteDevice=i=>this.ws("device/delete",{device_id:i});this.send=(i,t,e=!1)=>this.ws("send",{device_id:i,command:t,confirm:e});this.control=(i,t,e="press",s)=>this.ws("control",{area_id:i,target:t,action:e,...s===void 0?{}:{value:s}});this.runAction=(i,t)=>this.ws("action/run",{area_id:i,action_id:t});this.pasteCode=(i,t,e,s="auto")=>this.ws("code/paste",{device_id:i,command:t,code:e,format:s});this.storeCode=(i,t,e)=>this.ws("code/store",{device_id:i,command:t,code:e});this.clearCode=(i,t)=>this.ws("code/clear",{device_id:i,command:t});this.learnFastKey=(i,t)=>this.ws("fast_keys/learn",{device_id:i,command:t});this.firetvPin=i=>this.ws("firetv/pin",{device_id:i});this.firetvPair=(i,t)=>this.ws("firetv/pair",{device_id:i,pin:t});this.firetvUnpair=i=>this.ws("firetv/unpair",{device_id:i});this.forgetFastKeys=i=>this.ws("fast_keys/forget",{device_id:i});this.learnBroadlink=(i,t)=>this.ws("learn/broadlink",{device_id:i,command:t});this.search=(i,t)=>this.ws("library/search",{query:i,category:t});this.importLibrary=i=>this.ws("library/import",i);this.identify=(i,t,e,s)=>this.ws("identify",{area_id:i,codes:t,brand:e,category:s});this.bind=(i,t,e=!1)=>this.ws("bind",{device_id:i,set_id:t,overwrite:e});this.sendCandidate=(i,t,e="power")=>this.ws("candidate/send",{device_id:i,set_id:t,command:e});this.migratePreview=i=>this.ws("migrate/preview",i);this.migrateRun=i=>this.ws("migrate/run",i)}setHass(i){this.hass=i}ws(i,t={}){return this.hass.callWS({type:`${vt}/${i}`,...t})}capture(i,t,e){return this.hass.connection.subscribeMessage(e,{type:`${vt}/capture`,area_id:i,receivers:t})}train(i,t){return this.hass.connection.subscribeMessage(t,{type:`${vt}/train`,...i})}subscribe(i){return this.hass.connection.subscribeMessage(i,{type:`${vt}/subscribe`})}};var N=tt`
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
  .chip.missed { opacity: 0.6; text-decoration: line-through; }
  .chip.current { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
  .fast-keys { border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, 0.2)); padding: 8px 0; margin: 8px 0; }
  .fast-keys + .fast-keys { border-top: none; margin-top: -8px; }
  .fast-prompt { display: flex; gap: 12px; align-items: center; padding: 8px 0; }
  .fast-prompt ha-icon { --mdc-icon-size: 32px; color: var(--primary-color, #03a9f4); }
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
  .btn .state { font-size: 12px; color: var(--ua-muted); }
  .btn.on ha-icon { color: var(--state-light-active-color, var(--state-active-color, #ffb300)); }
  .btn.control.on ha-icon { color: var(--state-active-color, var(--ua-accent)); }
  .btn.confirming { outline: 2px solid var(--ua-warn); outline-offset: -2px; }
  .btn.confirming .state { color: var(--ua-warn); }
  .btn.readonly { cursor: default; }
  .lights-row { display: grid; grid-template-columns: minmax(96px, 1fr) 2fr; gap: var(--ua-gap); }
  .dimmer {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    background: var(--ua-btn-bg);
    border-radius: var(--ua-radius);
    color: var(--ua-muted);
    min-width: 0;
  }
  .dimmer { touch-action: pan-y; cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  .dimmer .track { position: relative; flex: 1; min-width: 0; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--ua-muted) 35%, transparent); }
  .dimmer .fill { position: absolute; inset: 0 auto 0 0; width: var(--level); border-radius: 3px; background: var(--ua-accent); }
  .dimmer .thumb {
    position: absolute; top: 50%; left: var(--level); width: 18px; height: 18px; margin: -9px 0 0 -9px;
    border-radius: 50%; background: var(--ua-accent); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  .dimmer .pct { font-size: 13px; min-width: 3ch; text-align: right; }
  .light-list { display: flex; gap: 6px; flex-wrap: wrap; margin-top: var(--ua-gap); }
  .btn.light-chip {
    flex-direction: row;
    min-height: 36px;
    padding: 0 12px 0 8px;
    gap: 6px;
  }
  .btn.light-chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; }
  .btn.gone { opacity: 0.45; }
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
  .banner.firetv { align-items: flex-start; }
  .banner.firetv > ha-icon { color: var(--info-color, #039be5); margin-top: 2px; }
  .banner.firetv .actions-row { margin: 8px 0 0; align-items: flex-end; }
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
`;var xe={"room.pick":"Room","focus.label":"Arrows and menus control","access.denied":"You don't have access to the remote. An admin can add you in Settings \u2192 Devices & services \u2192 Universal Remote \u2192 Configure.","room.empty":"Nothing is set up in this room yet.","room.empty_can_edit":"Nothing is set up in this room yet. Tap the pencil to add a device.","tab.room":"Room","edit.open":"Edit","edit.done":"Done","edit.layout":"Layout","edit.devices":"Devices","edit.room":"Room setup","edit.import":"Import","layout.template":"Layout","layout.following":"Following shared layout","layout.mine":"Your own layout","layout.hide":"Hide","layout.show":"Show","layout.up":"Move up","layout.down":"Move down","layout.save":"Save my layout","layout.save_template":"Save as template","layout.shared":"Share with everyone","layout.saved":"Saved. Only your remote changed.","layout.save_default":"Set default","layout.saved_default":"Saved as this room's default. Anyone who saved their own layout keeps it.","layout.hidden":"hidden","device.add":"Add device","device.name":"Name","device.type":"Type","device.transmitter":"Sends through","device.fallback":"Fallback transmitter","device.none":"None","device.delete":"Remove device","device.codes":"Buttons","device.learned":"learned","device.missing":"missing","device.suggested":"Found in this room","found.title":"Already in Home Assistant","found.note":"Devices in a room are set up there automatically. These have no room in Home Assistant yet, so pick which to add here. Learned Broadlink buttons come with them.","found.learned":"{count} learned on {remote}","found.network":"No IR needed","found.in":"in {room}","found.add":"Add","found.added":"{name} added with {count} buttons.","found.other":"Or set one up from scratch","rooms.more":"More rooms\u2026","guess.phone":"Which Bermuda sensor is your phone?","guess.phone_none":"Not listed","device.bound_to":"Code set","codes.learn":"Learn","codes.paste":"Paste","codes.clear":"Clear","codes.guided":"Learn missing buttons","codes.library":"Find codes","codes.train":"Auto-train","codes.paste_hint":"Raw timings, Pronto hex or Broadlink base64","wizard.title":"Add a device","wizard.next":"Next","wizard.back":"Back","wizard.cancel":"Cancel","wizard.finish":"Finish","wizard.press_power":"Point your remote at {receiver} and press Power.","wizard.press_more":"Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.","wizard.no_receiver":"This room has no receiver we can listen on, so search the library by brand instead.","wizard.brand":"Brand or model","wizard.search":"Search","wizard.looks_like":"Looks like {name}, matched {matched} of {of}.","wizard.test":"Test power","wizard.did_it_work":"Did the device react?","wizard.yes_bind":"Yes, use these codes","wizard.no_next":"No, try the next one","wizard.skip_learn":"Skip and learn buttons myself","wizard.bound":"{count} buttons set from {name}. {missing} still need learning.","wizard.heard":"Heard by the room's receiver.","wizard.not_heard":"The room's receiver did not hear it.","learn.title":"Learn {device}","learn.press":"Press {button} on your remote.","learn.broadlink_press":"The Broadlink is listening. Press {button} on your remote now.","learn.captured":"Captured {label}","learn.skip":"Skip","learn.done":"All buttons are set.","learn.retry":"Try again","train.title":"Auto-train","train.from":"Send with","train.to":"Teach","train.start":"Start","train.learned":"learned","train.not_heard":"not heard","train.failed":"failed","roles.title":"Who does what","roles.note":"Pick which device each part of the Room remote uses. Default: power and volume from the TV, arrows and menus from a streamer such as a Fire TV.","roles.auto":"Default","roles.off":"Off (hide it)","lights.title":"Lights","lights.on":"On","lights.off":"Off","lights.count":"{on} of {all} on","lights.brightness":"Brightness","lights.setup":"Room lights","lights.setup_note":"Lights in this room's Home Assistant area show on the Room remote as one switch and dimmer. Untick any you don't want in the group.","lights.show":"Show the room's lights","lights.none":"No lights are in this area in Home Assistant yet.","plugs.title":"Plugs","plugs.confirm":"Tap again to turn off","plugs.setup":"Room plugs","plugs.setup_note":"Plugs in this room's Home Assistant area. Ones with a media name (TV, Fire Stick, DVD and so on) show on the Room remote by default. Tick any other to add it, or untick one to hide it.","plugs.show":"Show the room's plugs","plugs.none":"No plugs or switches are in this area in Home Assistant yet.","controls.title":"Controls","controls.setup":"Entity controls","controls.setup_note":"Add any Home Assistant entity to the Room remote. Switches, fans and lights toggle, scenes and scripts run, buttons press, and anything else shows its state.","controls.add":"Add","controls.pick":"Entity","controls.missing":"Not found","actions.title":"Room actions","actions.add":"Add action","actions.name":"Action name","actions.steps":"Steps","actions.add_command":"Press a button","actions.add_service":"Call an action","actions.add_delay":"Wait","perms.title":"Permissions in this room","perms.learn":"Learn codes","perms.edit":"Edit setup","perms.inherit":"Same as everywhere","perms.admins":"Admins only","perms.everyone":"Everyone","perms.selected":"Selected users","receivers.title":"Receivers","migrate.title":"Import the old remote","migrate.path":"Dashboard file (inside config)","migrate.state":"State helper","migrate.preview":"Preview","migrate.run":"Import into this room","migrate.learned":"{learned} of {total} buttons learned","migrate.done":"Imported. The old dashboard and helpers were not changed.","guess.unsure":"Not sure which room you're in. Pick one:","guess.guessed":"Guessed from {reasons}","reason.bermuda":"your phone's location","reason.presence":"presence sensors","reason.unifi":"your Wi-Fi access point","reason.only_occupied":"the only occupied room","me.title":"Room choice","me.hold":"When I open the remote","hold.guess_on_open":"Guess my room every time","hold.sticky":"Keep the room I picked","hold.guess_after":"Keep my pick for a while, then guess","me.minutes":"Minutes to keep my pick","me.sensor":"Phone location sensor","me.sensor_auto":"Automatic (from my person)","me.pin":"Keep this screen on {room}","me.pin_note":"For a wall tablet. Saved in this browser only.","me.now":"Now: {room} ({level})","net.from":"Controlled through {entity}","net.refresh":"Refresh buttons","net.apps":"Apps on the remote","net.set":"Set","net.command":"Command sent to {entity}","net.not_mapped":"not mapped","firetv.title":"Fast control","firetv.off":"Connect to the Fire TV the way Amazon's Fire TV phone app does, so keys and apps respond straight away. No remote needed: the TV shows a PIN.","firetv.on":"On. Keys and apps go through the Fire TV app connection; anything it can't do uses ADB.","firetv.refused":"The Fire TV stopped accepting this connection (it may have been reset). Pair again to turn fast control back on.","firetv.show_pin":"Show PIN on the TV","firetv.pin":"PIN shown on the TV","firetv.pair":"Pair","firetv.unpair":"Turn off","firetv.banner":"{name} can respond much faster. Pair it once with a PIN shown on the TV (no Fire TV remote needed).","firetv.paired":"Paired. Keys now go straight to the Fire TV.","fast.or":"Have the Fire TV's own remote? You can also teach its buttons instead.","fast.title":"Fast keys","fast.none":"Keys go through Android's input command, which takes a moment on a Fire TV. Teach this remote the TV's own remote buttons to send them instantly.","fast.some":"Fast: {keys}. Other keys use Android's input command.","fast.learn":"Learn from the TV's remote","fast.forget":"Forget fast keys","fast.press":"Press {key} on the TV's own remote now","fast.wait":"Listening for {seconds} seconds\u2026","fast.got":"Got it","fast.missed":"Didn't see a press","fast.skip":"Skip","fast.stop":"Stop","fast.done":"{count} fast keys learned.","net.added":"{count} buttons set up from {name}. Nothing to learn.","wizard.no_transmitter_needed":"Controlled over the network, no IR transmitter needed.","heard.banner":"New remote heard in {room} ({protocol}). Set it up?","heard.setup":"Set up","heard.dismiss":"Not now","error.generic":"Something went wrong: {msg}","error.not_allowed":"You don't have permission for that.",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete"};function o(r,i={}){let t=xe[r]??r;for(let[e,s]of Object.entries(i))t=t.replaceAll(`{${e}}`,String(s));return t}var te={power:"Power",input:"Input",home:"Home",menu:"Menu",up:"Up",down:"Down",left:"Left",right:"Right",ok:"OK",back:"Back",exit:"Exit",info:"Info",guide:"Guide",settings:"Settings",volume_up:"Vol +",volume_down:"Vol \u2212",mute:"Mute",channel_up:"Ch +",channel_down:"Ch \u2212",play_pause:"Play/Pause",stop:"Stop",rewind:"Rewind",fast_forward:"Forward",record:"Record",sound_mode:"Sound mode",bass_up:"Bass +",bass_down:"Bass \u2212",speed_up:"Faster",speed_down:"Slower",previous:"Previous",next:"Next",power_on:"On",power_off:"Off",oscillate:"Oscillate",timer:"Timer",mode:"Mode",light:"Light",focus_in:"Focus +",focus_out:"Focus \u2212",keystone_up:"Keystone +",keystone_down:"Keystone \u2212",blank:"Blank"},Ct={on:"On",off:"Off",open:"Open",closed:"Closed",opening:"Opening",closing:"Closing",locked:"Locked",unlocked:"Unlocked",unavailable:"Unavailable",unknown:"",playing:"Playing",paused:"Paused",idle:"Idle",standby:"Standby",heat:"Heat",cool:"Cool",heat_cool:"Heat/Cool"};function It(r,i,t={}){if(["scene","button","input_button"].includes(r))return i==="unavailable"?Ct.unavailable:"";if(r==="script")return i==="on"?"Running":"";if(i in Ct)return Ct[i];let e=t.unit_of_measurement;return e?`${i} ${String(e)}`:i.replace(/_/g," ").replace(/^\w/,s=>s.toUpperCase())}function E(r){if(te[r])return te[r];let i=/^num_(\d)$/.exec(r);return i?i[1]:r.replace(/_/g," ").replace(/^\w/,t=>t.toUpperCase())}var Ee={power:"Power",input:"Input",navigation:"Navigation",volume:"Volume",channels:"Channels",playback:"Playback",menu:"Menu",numbers:"Numbers",apps:"Apps",more:"More",actions:"Actions"},Y=r=>Ee[r]??r,Se={tv:"TV",soundbar:"Soundbar",av_receiver:"AV receiver",streamer:"Streamer",projector:"Projector",fan:"Fan",generic:"Other"},z=r=>Se[r]??r;var Te=new Set(["volume_up","volume_down","up","down","left","right","channel_up","channel_down","rewind","fast_forward","bass_up","bass_down","speed_up","speed_down","focus_in","focus_out","keystone_up","keystone_down"]);function ee(r){return!r.action_id&&!!r.command&&Te.has(r.command)}var ft=class{constructor(i,t){this.host=i;this.cb=t;this.lastScroll=-1/0;this.watched=[];this.onScroll=()=>{this.lastScroll=performance.now(),this.end()}}attach(){let i=new Set(this.watched),t=[window,document];for(let e=this.host;e;e=e.parentNode??(e instanceof ShadowRoot?e.host:null))e instanceof Element&&t.push(e);for(let e of t)i.has(e)||(e.addEventListener("scroll",this.onScroll,{passive:!0,capture:!0}),this.watched.push(e))}detach(){for(let i of this.watched)i.removeEventListener("scroll",this.onScroll,{capture:!0});this.watched=[],this.end()}down(i,t){if(t.button!==0)return;this.end();let e=t.currentTarget;if(t.pointerType==="mouse"){let a=e.getBoundingClientRect();this.current={button:i,el:e,pointerId:t.pointerId,x:t.clientX,y:t.clientY,left:a.left,top:a.top,fired:!0},this.cb.fire(i,e,ee(i),!1);return}if(this.attach(),performance.now()-this.lastScroll<350)return;let s=e.getBoundingClientRect(),n={button:i,el:e,pointerId:t.pointerId,x:t.clientX,y:t.clientY,left:s.left,top:s.top,fired:!1};this.current=n,ee(i)&&(n.holdTimer=window.setTimeout(()=>{if(this.current===n){if(this.shifted(n))return this.end();n.fired=!0,this.cb.fire(i,e,!0,!0)}},1e3))}move(i){let t=this.current;!t||t.pointerId!==i.pointerId||i.pointerType==="mouse"||Math.hypot(i.clientX-t.x,i.clientY-t.y)>8&&this.end()}up(i){let t=this.current;!t||t.pointerId!==i.pointerId||(!t.fired&&i.pointerType!=="mouse"&&!this.shifted(t)&&Math.hypot(i.clientX-t.x,i.clientY-t.y)<=8&&this.cb.fire(t.button,t.el,!1,!0),this.end())}cancel(i){this.current?.pointerId===i.pointerId&&this.end()}end(){let i=this.current;this.current=void 0,i&&(window.clearTimeout(i.holdTimer),i.fired&&this.cb.stop(i.el))}shifted(i){let t=i.el.getBoundingClientRect();return Math.hypot(t.left-i.left,t.top-i.top)>8/2}};function g(r){return l`<ha-icon .icon=${r}></ha-icon>`}function Ae(r){return r.target?`e:${r.target}`:r.action_id?`a:${r.action_id}`:`${r.device_id}:${r.command}`}function T(r,i,t="",e){let s=!r.action_id&&!r.target&&!r.available,n=["btn",t,r.wide?"wide":"",s?i.learnMode?"learnable":"missing":"",r.command==="power"?"power":"",i.flash===Ae(r)?"flash":""].join(" "),a=r.label||(r.command?E(r.command):""),d=r.command&&/^num_\d$/.test(r.command);return l`<button
    class=${n}
    title=${a}
    aria-label=${a}
    aria-disabled=${s&&!i.learnMode?"true":"false"}
    @pointerdown=${c=>i.down(r,c)}
    @pointermove=${c=>i.move(c)}
    @pointerup=${c=>i.up(c)}
    @pointerleave=${c=>i.cancel(c)}
    @pointercancel=${c=>i.cancel(c)}
    @click=${c=>{c.detail===0&&i.activate(r)}}
    @contextmenu=${c=>c.preventDefault()}
  >
    ${e??(d?l`<span class="num">${a}</span>`:l`${g(r.icon)}<span>${a}</span>`)}
  </button>`}function J(r,i){return r.find(t=>t.command===i)}function Re(r,i){let t=(s,n="")=>{let a=J(r.buttons,s);return a?T(a,i,n,g(a.icon)):l`<span></span>`},e=r.buttons.filter(s=>!["up","down","left","right","ok"].includes(s.command??""));return l`<div class="dpad">
      <span></span>${t("up")}<span></span>
      ${t("left")}${t("ok","ok")}${t("right")}
      <span></span>${t("down")}<span></span>
    </div>
    ${e.length?l`<div class="dpad-extra">${e.map(s=>T(s,i))}</div>`:p}`}function lt(r,i,t,e,s){let n=J(r.buttons,t),a=J(r.buttons,e);return!n&&!a?p:l`<div class="rocker">
    ${n?T(n,i,"",g(n.icon)):p}
    <div class="label">${s}</div>
    ${a?T(a,i,"",g(a.icon)):p}
  </div>`}var Z={volume:["volume_up","volume_down","VOL"],channels:["channel_up","channel_down","CH"]};function Mt(r){let[i,t]=Z[r.role??""]??["",""];return r.buttons.filter(e=>e.command!==i&&e.command!==t)}function Le(r,i){let[t,e,s]=Z[r.role],n=Mt(r);return l`<div class="rockers ${n.length?"with-side":""}">
    ${lt(r,i,t,e,s)}
    ${n.length?l`<div class="grid side">${n.map(a=>T(a,i))}</div>`:p}
  </div>`}function Pe(r,i,t){let e=[...Mt(r),...Mt(i)];return l`<div class="section" data-section=${r.id}>
    <div class="rockers pair ${e.length?"":"bare"}">
      ${lt(r,t,...Z.volume)}
      ${e.length?l`<div class="grid ${e.length===1?"one":"two"}">${e.map(s=>T(s,t))}</div>`:p}
      ${lt(i,t,...Z.channels)}
    </div>
  </div>`}var Ce=new Set(["power","input","actions"]);function bt(r){return r.kind==="device"?`device:${r.id.split(":")[0]}`:"room"}function Ie(r){return r.kind==="actions"?"actions":r.role??""}function Ht(r,i){let t=[],e=[],s="",n=()=>{e.length&&t.push(l`<div class="section" data-section="quick"><div class="grid">${e.map(d=>T(d,i))}</div></div>`),e=[]},a=new Set;for(let d of r){if(a.has(d.id))continue;let c=Ie(d);if(Ce.has(c)){s!==bt(d)&&n(),s=bt(d),e.push(...d.buttons);continue}if(n(),c==="volume"){let h=r.find(v=>v.role==="channels"&&bt(v)===bt(d)&&!a.has(v.id));if(h&&lt(d,i,...Z.volume)!==p&&lt(h,i,...Z.channels)!==p){a.add(h.id),t.push(Pe(d,h,i));continue}}t.push(Be(d,i))}return n(),t}function Me(r,i){return l`<div class="grid">
    ${["num_1","num_2","num_3","num_4","num_5","num_6","num_7","num_8","num_9","","num_0",""].map(e=>{let s=e?J(r.buttons,e):void 0;return s?T(s,i):l`<span></span>`})}
  </div>`}var He=new Set(["on","open","opening","unlocked","playing","heat","cool","heat_cool","auto","dry","fan_only"]);function Ve(r){let i=r?.brightness;return typeof i=="number"?Math.max(1,Math.round(i/2.55)):null}var G=new WeakMap;function se(r,i){let t=r.querySelector(".track").getBoundingClientRect();return Math.min(100,Math.max(1,Math.round((i-t.left)/t.width*100)))}function $t(r,i){r.style.setProperty("--level",`${i??0}%`),r.querySelector(".pct").textContent=i===null?"\u2013":`${i}%`,r.setAttribute("aria-valuenow",String(i??0))}function Oe(r,i,t,e){let s=(n,a)=>{$t(n,a),t.dim?.(r,a)};return l`<div class="dimmer" role="slider" tabindex="0" aria-label=${e} aria-valuemin="1" aria-valuemax="100"
    aria-valuenow=${i??0} title=${e} style="--level:${i??0}%"
    @pointerdown=${n=>{let a=n.currentTarget,d={id:n.pointerId,x:n.clientX,y:n.clientY,from:i??0,value:i??0,active:n.pointerType==="mouse"};G.set(a,d),d.active&&(a.setPointerCapture?.(n.pointerId),d.value=se(a,n.clientX),$t(a,d.value))}}
    @pointermove=${n=>{let a=n.currentTarget,d=G.get(a);if(!(!d||d.id!==n.pointerId)){if(!d.active){let c=Math.abs(n.clientX-d.x),h=Math.abs(n.clientY-d.y);if(h>8&&h>=c){G.delete(a);return}if(c<=8||c<=h)return;d.active=!0,a.setPointerCapture?.(n.pointerId)}d.value=se(a,n.clientX),$t(a,d.value)}}}
    @pointerup=${n=>{let a=n.currentTarget,d=G.get(a);G.delete(a),d?.active&&d.id===n.pointerId&&s(a,d.value)}}
    @pointercancel=${n=>{let a=n.currentTarget,d=G.get(a);G.delete(a),d&&$t(a,i)}}
    @keydown=${n=>{let a={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10}[n.key];a&&(n.preventDefault(),s(n.currentTarget,Math.min(100,Math.max(1,(i??0)+a))))}}>
    ${g("mdi:brightness-6")}
    <div class="track"><div class="fill"></div><div class="thumb"></div></div>
    <span class="pct">${i===null?"\u2013":`${i}%`}</span>
  </div>`}function Ne(r,i){let t=r.entity_ids??[],e=t.map(h=>i.states?.[h]),s=e.filter(h=>h?.state==="on"),n=s.map(h=>Ve(h?.attributes)).filter(h=>h!==null),a=n.length?Math.round(n.reduce((h,v)=>h+v,0)/n.length):null,d={target:"lights",icon:s.length?"mdi:lightbulb-group":"mdi:lightbulb-group-off-outline",label:o("lights.title")},c=t.length===1?s.length?o("lights.on"):o("lights.off"):o("lights.count",{on:s.length,all:t.length});return l`<div class="section lights" data-section=${r.id}>
    <div class="lights-row">
      ${T(d,i,`lights-btn ${s.length?"on":""}`,l`${g(d.icon)}<span>${o("lights.title")}</span><span class="state">${c}</span>`)}
      ${Oe("lights",a,i,o("lights.brightness"))}
    </div>
    ${t.length>1?l`<div class="light-list">${t.map((h,v)=>{let f=e[v],_=String(f?.attributes?.friendly_name??h),S=f?.state==="on",F={target:h,icon:S?"mdi:lightbulb-on":"mdi:lightbulb-outline",label:_};return T(F,i,`light-chip ${S?"on":""} ${f&&f.state!=="unavailable"?"":"gone"}`,l`${g(F.icon)}<span>${_}</span>`)})}</div>`:p}
  </div>`}function ze(r,i){return l`<div class="section" data-section=${r.id}>
    <div class="section-title">${r.title||o("plugs.title")}</div>
    <div class="grid">
      ${(r.controls??[]).map(t=>{let e=i.states?.[t.entity_id],s=String(e?.attributes?.friendly_name??t.name),n=e?.state==="on",a=n&&i.confirming===t.entity_id,d={target:t.entity_id,action:n?"turn_off":"turn_on",confirm:n,label:s,icon:String(e?.attributes?.icon??t.icon),available:!!e&&e.state!=="unavailable"},c=a?o("plugs.confirm"):e?It(t.domain,e.state,e.attributes):o("controls.missing");return T(d,i,`control ${n?"on":""} ${a?"confirming":""} ${d.available?"":"gone"}`,l`${g(d.icon)}<span>${s}</span>${c?l`<span class="state">${c}</span>`:p}`)})}
    </div>
  </div>`}function De(r,i){let t=r.controls??[];return l`<div class="section" data-section=${r.id}>
    <div class="section-title">${r.title||o("controls.title")}</div>
    <div class="grid">
      ${t.map(e=>{let s=i.states?.[e.entity_id],n=s?It(e.domain,s.state,s.attributes):o("controls.missing"),a=String(s?.attributes?.friendly_name??e.name),d={target:e.entity_id,icon:String(s?.attributes?.icon??e.icon),label:a,available:e.actionable},c=s&&He.has(s.state);return T(d,i,`control ${c?"on":""} ${e.actionable?"":"readonly"}`,l`${g(d.icon)}<span>${a}</span>${n?l`<span class="state">${n}</span>`:p}`)})}
    </div>
  </div>`}function Be(r,i,t=!0){if(r.kind==="lights")return Ne(r,i);if(r.kind==="plugs")return ze(r,i);if(r.kind==="entities")return De(r,i);let e=r.kind==="actions"?"actions":r.role,s=r.title||(e?Y(e):""),n;return e==="navigation"&&J(r.buttons,"up")?n=Re(r,i):e==="volume"&&(J(r.buttons,"volume_up")||J(r.buttons,"volume_down"))||e==="channels"?n=Le(r,i):e==="numbers"?n=Me(r,i):n=l`<div class="grid">${r.buttons.map(a=>T(a,i))}</div>`,l`<div class="section" data-section=${r.id}>
    ${t&&s&&e!=="power"?l`<div class="section-title">${s}</div>`:p}
    ${n}
  </div>`}function P(r,i,t={}){r.dispatchEvent(new CustomEvent(i,{detail:t,bubbles:!0,composed:!0}))}function ne(r){let i=r;return i?.code==="unauthorized"?o("error.not_allowed"):o("error.generic",{msg:i?.message??String(r)})}var C=class extends k{constructor(){super(...arguments);this.transmitters=[];this.error=""}static{this.styles=N}close(t=!1){P(this,"ua-dialog-closed",{changed:t})}receivers(){return this.room.setup?.receivers??[]}frame(t,e){return l`<div class="scrim" @click=${s=>s.target===s.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-label=${t}>
        <h2>${t}</h2>
        ${this.error?l`<div class="banner error">${this.error}</div>`:p}
        ${e}
      </div>
    </div>`}async guard(t){this.error="";try{await t()}catch(e){this.error=ne(e)}}};u([b({attribute:!1})],C.prototype,"api",2),u([b({attribute:!1})],C.prototype,"room",2),u([b({attribute:!1})],C.prototype,"transmitters",2),u([m()],C.prototype,"error",2);var y=class extends C{constructor(){super(...arguments);this.suggestions=[];this.step="basics";this.name="";this.type="tv";this.transmitter="";this.entityId=null;this.deviceId="";this.captured=[];this.candidates=[];this.matchIndex=0;this.tested=null;this.query="";this.busy=!1;this.result="";this.network=!1;this.broadlinkDevice=null}connectedCallback(){super.connectedCallback();let t=this.emitters();this.transmitter=this.room.setup?.transmitters[0]??t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}emitters(){return this.transmitters.filter(t=>t.role==="emitter")}async createDevice(){await this.guard(async()=>{let t=this.name||z(this.type);if(this.entityId){let n=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:"network",entity_id:this.entityId});this.deviceId=n.device_id,this.result=o("net.added",{count:n.commands,name:t}),this.network=!0,this.step="done",P(this,"ua-changed");return}if(this.broadlinkDevice){let n=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:"broadlink",transmitter:this.transmitter,broadlink_device:this.broadlinkDevice,import_learned:!0});this.deviceId=n.device_id,this.result=o("found.added",{name:t,count:n.commands}),this.step="done",P(this,"ua-changed");return}let e=this.transmitter.startsWith("infrared.")?"infrared":"broadlink",s=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:e,transmitter:this.transmitter||null});this.deviceId=s.device_id,this.step="identify",P(this,"ua-changed"),await this.listen()})}async listen(){let t=this.receivers();t.length&&(this.unsub=await this.api.capture(this.room.area_id,t,e=>{let s=this.captured[this.captured.length-1];s&&JSON.stringify(s.identity)===JSON.stringify(e.code.identity)&&e.code.identity||(this.captured=[...this.captured,e.code])}))}async identify(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.identify(this.room.area_id,this.captured,this.query||null,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async search(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.search(this.query,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async test(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{this.tested=await this.api.sendCandidate(this.deviceId,t.id,"power")})}async bind(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{let e=await this.api.bind(this.deviceId,t.id);this.result=o("wizard.bound",{count:e.bound.length,name:t.name,missing:e.missing.length}),this.step="done",P(this,"ua-changed")})}renderBasics(){return l`
      ${this.suggestions.length?l`<div class="note">${o("found.title")}</div>
            <div class="actions-row">
              ${this.suggestions.map(t=>{let e=t.kind==="broadlink"?this.broadlinkDevice===t.broadlink_device&&this.transmitter===t.remote_entity:this.entityId===t.entity_id;return l`<button class="chip ${e?"on":""}"
                  @click=${()=>{if(e){this.entityId=null,this.broadlinkDevice=null;return}this.name=t.name,this.type=t.type,t.kind==="broadlink"?(this.entityId=null,this.broadlinkDevice=t.broadlink_device??null,this.transmitter=t.remote_entity??this.transmitter):(this.broadlinkDevice=null,this.entityId=t.entity_id)}}>${t.name}${t.here||!t.area_name?"":` (${t.area_name})`}</button>`})}
            </div>`:p}
      <label class="field">${o("device.name")}
        <input .value=${this.name} placeholder=${z(this.type)} @input=${t=>this.name=t.target.value} />
      </label>
      <label class="field">${o("device.type")}
        <select @change=${t=>this.type=t.target.value}>
          ${["tv","soundbar","av_receiver","streamer","projector","fan","generic"].map(t=>l`<option value=${t} ?selected=${t===this.type}>${z(t)}</option>`)}
        </select>
      </label>
      ${this.entityId?l`<div class="note">${g("mdi:lan")} ${o("wizard.no_transmitter_needed")}</div>`:l`<label class="field">${o("device.transmitter")}
            <select @change=${t=>this.transmitter=t.target.value}>
              ${this.emitters().map(t=>l`<option value=${t.entity_id} ?selected=${t.entity_id===this.transmitter}>
                  ${t.name}${t.area_name?` (${t.area_name})`:""}</option>`)}
            </select>
          </label>`}
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("wizard.cancel")}</button>
        <button class="action primary" ?disabled=${!this.transmitter&&!this.entityId} @click=${this.createDevice}>${o("wizard.next")}</button>
      </div>`}renderIdentify(){let t=this.receivers(),e=this.transmitters.find(s=>s.entity_id===t[0])?.name??t[0];return l`
      ${t.length?l`<div class="big-prompt">
            <div class="pulse">${g("mdi:remote")}</div>
            ${this.captured.length?o("wizard.press_more",{count:this.captured.length}):o("wizard.press_power",{receiver:e})}
          </div>
          ${this.captured.map(s=>l`<div class="row"><span class="pill ok">${s.label??"raw"}</span></div>`)}`:l`<div class="note">${o("wizard.no_receiver")}</div>`}
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${s=>this.query=s.target.value} />
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("wizard.skip_learn")}</button>
        ${this.captured.length?l`<button class="action primary" ?disabled=${this.busy} @click=${this.identify}>${o("wizard.next")}</button>`:l`<button class="action primary" ?disabled=${this.busy||!this.query} @click=${this.search}>${o("wizard.search")}</button>`}
      </div>`}renderResults(){let t=this.candidates[this.matchIndex];return t?l`
      <div class="match best">
        <div><b>${t.matched!==void 0?o("wizard.looks_like",{name:t.name,matched:t.matched,of:t.of??0}):t.name}</b></div>
        <div class="sub note">${t.source} · ${t.licence}${t.buttons?` \xB7 ${t.buttons.length} buttons`:""}</div>
      </div>
      ${this.tested?l`<div class="note">${this.tested.heard===!0?o("wizard.heard"):this.tested.heard===!1?o("wizard.not_heard"):""}</div>
            <div class="big-prompt">${o("wizard.did_it_work")}</div>
            <div class="actions-row">
              <button class="action" @click=${()=>{this.matchIndex++,this.tested=null}}>${o("wizard.no_next")}</button>
              <button class="action primary" @click=${this.bind}>${o("wizard.yes_bind")}</button>
            </div>`:l`<div class="actions-row">
            <button class="action" @click=${()=>this.step="identify"}>${o("wizard.back")}</button>
            <button class="action" @click=${this.bind}>${o("wizard.yes_bind")}</button>
            <button class="action primary" @click=${this.test}>${o("wizard.test")}</button>
          </div>`}
      ${this.candidates.length>1?l`<div class="note">${this.matchIndex+1} / ${this.candidates.length}</div>`:p}`:l`<div class="note">No matching code sets.</div>
        <div class="actions-row">
          <button class="action" @click=${()=>this.step="identify"}>${o("wizard.back")}</button>
          <button class="action primary" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>
        </div>`}render(){let t=this.step==="basics"?this.renderBasics():this.step==="identify"?this.renderIdentify():this.step==="results"?this.renderResults():l`<div class="big-prompt">${this.result}</div>
          <div class="actions-row">
            ${this.network?l`<button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button>`:l`<button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
                <button class="action primary" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>`}
          </div>`;return this.frame(o("wizard.title"),t)}};u([b({attribute:!1})],y.prototype,"suggestions",2),u([m()],y.prototype,"step",2),u([m()],y.prototype,"name",2),u([m()],y.prototype,"type",2),u([m()],y.prototype,"transmitter",2),u([m()],y.prototype,"entityId",2),u([m()],y.prototype,"deviceId",2),u([m()],y.prototype,"captured",2),u([m()],y.prototype,"candidates",2),u([m()],y.prototype,"matchIndex",2),u([m()],y.prototype,"tested",2),u([m()],y.prototype,"query",2),u([m()],y.prototype,"busy",2),u([m()],y.prototype,"result",2),u([m()],y.prototype,"network",2),u([m()],y.prototype,"broadlinkDevice",2),y=u([x("ua-add-device")],y);var M=class extends C{constructor(){super(...arguments);this.commands=[];this.index=0;this.status="waiting";this.lastLabel="";this.learning=!1}connectedCallback(){super.connectedCallback(),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}get usesBroadlink(){return(this.device.transmitter??"").startsWith("remote.")&&!this.receivers().length}get current(){return this.commands[this.index]}async start(){if(this.usesBroadlink){this.learnBroadlink();return}await this.guard(async()=>{this.unsub=await this.api.capture(this.room.area_id,this.receivers(),t=>{this.onCode(t.code)})})}async onCode(t){let e=this.current;!e||this.status==="captured"||await this.guard(async()=>{await this.api.storeCode(this.device.id,e,t),this.lastLabel=t.label??"raw code",this.status="captured",P(this,"ua-changed"),setTimeout(()=>this.advance(),700)})}async learnBroadlink(){let t=this.current;if(!(!t||this.learning)){this.learning=!0,this.status="waiting";try{await this.api.learnBroadlink(this.device.id,t),this.status="captured",this.lastLabel="Broadlink",P(this,"ua-changed"),this.learning=!1,setTimeout(()=>this.advance(),700)}catch(e){this.learning=!1,this.status="failed",this.error=ne(e)}}}advance(){this.index++,this.status="waiting",this.error="",this.usesBroadlink&&this.current&&this.learnBroadlink()}render(){let t=this.current,e=this.commands.length?Math.round(this.index/this.commands.length*100):100,s=t?l`<div class="progress"><div style="width:${e}%"></div></div>
          <div class="big-prompt">
            <div class="pulse">${g("mdi:remote")}</div>
            ${this.status==="captured"?o("learn.captured",{label:this.lastLabel}):this.usesBroadlink?o("learn.broadlink_press",{button:E(t)}):o("learn.press",{button:E(t)})}
          </div>
          <div class="note" style="text-align:center">${this.index+1} / ${this.commands.length}</div>
          <div class="actions-row">
            <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
            ${this.status==="failed"?l`<button class="action primary" @click=${()=>{this.learnBroadlink()}}>${o("learn.retry")}</button>`:p}
            <button class="action" @click=${()=>this.advance()}>${o("learn.skip")}</button>
          </div>`:l`<div class="big-prompt">${o("learn.done")}</div>
          <div class="actions-row"><button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button></div>`;return this.frame(o("learn.title",{device:this.device.name}),s)}};u([b({attribute:!1})],M.prototype,"device",2),u([b({attribute:!1})],M.prototype,"commands",2),u([m()],M.prototype,"index",2),u([m()],M.prototype,"status",2),u([m()],M.prototype,"lastLabel",2),M=u([x("ua-learn")],M);var D=class extends C{constructor(){super(...arguments);this.command="";this.text="";this.name=""}render(){let t=!this.command;return this.frame(`${o("codes.paste")} \xB7 ${this.command?E(this.command):this.device.name}`,l`
      ${t?l`<label class="field">Button name<input .value=${this.name} @input=${e=>this.name=e.target.value} /></label>`:p}
      <label class="field">${o("codes.paste_hint")}
        <textarea .value=${this.text} @input=${e=>this.text=e.target.value}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text||t&&!this.name} @click=${()=>this.guard(async()=>{let e=this.command||this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_");await this.api.pasteCode(this.device.id,e,this.text),this.close(!0)})}>${o("save")}</button>
      </div>`)}};u([b({attribute:!1})],D.prototype,"device",2),u([b()],D.prototype,"command",2),u([m()],D.prototype,"text",2),u([m()],D.prototype,"name",2),D=u([x("ua-paste")],D);var H=class extends C{constructor(){super(...arguments);this.query="";this.results=[];this.busy=!1;this.importText=""}render(){return this.frame(`${o("codes.library")} \xB7 ${this.device.name}`,l`
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${t=>this.query=t.target.value}
          @keydown=${t=>t.key==="Enter"&&this.search()} />
      </label>
      <div class="actions-row">
        <button class="action primary" ?disabled=${this.busy} @click=${this.search}>${o("wizard.search")}</button>
      </div>
      <div class="list">
        ${this.results.map(t=>l`<div class="row">
            <div class="grow">${t.name}<div class="sub">${t.source} · ${z(t.category)} · ${t.licence}</div></div>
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
      <div class="actions-row"><button class="action" @click=${()=>this.close()}>${o("close")}</button></div>`)}async search(){this.busy=!0,await this.guard(async()=>{this.results=await this.api.search(this.query,this.device.type)}),this.busy=!1}};u([b({attribute:!1})],H.prototype,"device",2),u([m()],H.prototype,"query",2),u([m()],H.prototype,"results",2),u([m()],H.prototype,"busy",2),u([m()],H.prototype,"importText",2),H=u([x("ua-library")],H);var V=class extends C{constructor(){super(...arguments);this.source="";this.target="";this.steps=[];this.running=!1}connectedCallback(){super.connectedCallback(),this.source=this.device.transmitter??"";let t=this.transmitters.filter(e=>e.role==="receiver");this.target=t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}async start(){let t=Object.keys(this.device.commands);this.steps=t.map(e=>({command:e,status:"waiting"})),this.running=!0,await this.guard(async()=>{this.unsub=await this.api.train({device_id:this.device.id,commands:t,source:this.source,target:this.target},e=>{e.type==="step"?this.steps=this.steps.map((s,n)=>n===e.index?{...s,status:String(e.status)}:s):e.type==="done"&&(this.running=!1,P(this,"ua-changed"))})})}render(){let t=(e,s,n)=>l`<select
      @change=${a=>n(a.target.value)}>
      ${this.transmitters.filter(e).map(a=>l`<option value=${a.entity_id} ?selected=${a.entity_id===s}>${a.name}</option>`)}
    </select>`;return this.frame(`${o("train.title")} \xB7 ${this.device.name}`,l`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${o("train.from")}${t(e=>e.role==="emitter",this.source,e=>this.source=e)}</label>
      <label class="field">${o("train.to")}${t(e=>e.role==="receiver"||e.kind==="broadlink",this.target,e=>this.target=e)}</label>
      <div class="list">
        ${this.steps.map(e=>l`<div class="row"><div class="grow">${E(e.command)}</div>
          <span class="pill ${e.status==="learned"?"ok":e.status==="waiting"||e.status==="running"?"":"warn"}">${o(`train.${e.status}`)===`train.${e.status}`?e.status:o(`train.${e.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
        <button class="action primary" ?disabled=${this.running||!this.source||!this.target} @click=${this.start}>${o("train.start")}</button>
      </div>`)}};u([b({attribute:!1})],V.prototype,"device",2),u([m()],V.prototype,"source",2),u([m()],V.prototype,"target",2),u([m()],V.prototype,"steps",2),u([m()],V.prototype,"running",2),V=u([x("ua-train")],V);function w(r,i,t={}){r.dispatchEvent(new CustomEvent(i,{detail:t,bubbles:!0,composed:!0}))}var Fe=["power","input","navigation","volume","channels","playback","menu","numbers","apps"],A=class extends k{constructor(){super(...arguments);this.transmitters=[];this.deviceCommands={};this.open=null;this.editing=null;this.pairing=null;this.fast=null}allCommands(t){let s=[...this.deviceCommands[t.type]??[]];for(let n of[...t.extra_commands,...Object.keys(t.commands)])s.includes(n)||s.push(n);return[...s.filter(n=>!n.startsWith("app_")),...s.filter(n=>n.startsWith("app_"))]}sourceLabel(t){return{broadlink_named:"Broadlink",migrated:"imported",library:"library",captured:"captured",pasted:"pasted",trained:"trained",network:"network"}[t]??t}entryDetail(t){let e=t.action;return e?e.kind==="remote"||e.kind==="adb"?e.command??"":e.kind==="service"?`${e.service}${e.data?.source?` \xB7 ${e.data.source}`:""}`:e.kind==="remote_on"?"remote.turn_on":e.kind==="remote_off"?"remote.turn_off":e.kind:t.label??""}async saveNetwork(t){let e=this.editing;if(!e)return;let s=e.value.trim(),n=t.remote_entity&&!s.startsWith("media_player.")?{kind:"remote",command:s}:{kind:"service",service:s};await this.api.setNetworkCommand(t.id,e.command,n),this.editing=null,w(this,"ua-changed")}renderNetwork(t,e){let s=this.room.permissions,n=t.remote_entity??t.media_entity??t.entity_id??"",a=new Set(t.apps??[]);return l`
      ${s.edit?l`<div class="actions-row">
            <button class="action" @click=${()=>this.updateDevice(t,{refresh:!0})}>${g("mdi:refresh")} ${o("net.refresh")}</button>
          </div>
          ${t.app_sources?.length?l`<div class="note">${o("net.apps")}</div>
              <div class="actions-row" data-apps>
                ${t.app_sources.map(d=>l`<button class="chip ${a.has(d)?"on":""}" @click=${()=>{let c=t.app_sources.filter(h=>h===d?!a.has(d):a.has(h));this.updateDevice(t,{apps:c})}}>${t.app_icons?.[d]?g(t.app_icons[d]):p}${t.app_names?.[d]??d}</button>`)}
              </div>`:p}`:p}
      ${t.firetv?.available?this.renderFireTv(t):p}
      ${t.fast_commands?.length&&!t.firetv?.paired?this.renderFastKeys(t):p}
      <div>
        ${e.map(d=>{let c=t.commands[d],h=this.editing?.device===t.id&&this.editing.command===d;return l`<div class="row" data-command=${d}>
            <div class="grow">${c?.label??E(d)}<div class="sub">${c?`${this.sourceLabel(c.source)}${c.custom?" (set by hand)":""} \xB7 ${this.entryDetail(c)}`:o("net.not_mapped")}</div></div>
            ${s.learn&&!h?l`<button class="action" @click=${()=>this.editing={device:t.id,command:d,value:c?.action?.command??c?.action?.service??""}}>${o("net.set")}</button>
                ${c?l`<button class="action danger" @click=${()=>this.clear(t,d)}>${o("codes.clear")}</button>`:p}`:p}
          </div>
          ${h?l`<div class="row">
                <label class="field grow" style="margin:0">${o("net.command",{entity:n})}
                  <input .value=${this.editing.value} placeholder=${t.remote_entity?"input keyevent 3":"media_player.toggle"}
                    @input=${v=>this.editing={...this.editing,value:v.target.value}} /></label>
                <button class="action" @click=${()=>this.editing=null}>${o("cancel")}</button>
                <button class="action primary" ?disabled=${!this.editing.value.trim()} @click=${()=>this.saveNetwork(t)}>${o("save")}</button>
              </div>`:p}`})}
      </div>
      ${s.edit?l`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(t)}>${o("device.delete")}</button></div>`:p}`}renderFireTv(t){let e=t.firetv,s=this.pairing?.device===t.id?this.pairing:null,n=this.room.permissions.learn,a=async()=>{try{await this.api.firetvPair(t.id,s.pin),this.pairing={...s,shown:!1,message:o("firetv.paired")},w(this,"ua-changed")}catch(d){this.pairing={...s,message:d.message}}};return l`<div class="fast-keys" data-firetv>
      <div class="note"><b>${o("firetv.title")}</b> · ${e.paired&&!e.refused?o("firetv.on"):e.refused?o("firetv.refused"):o("firetv.off")}</div>
      ${s?.shown?l`<div class="actions-row">
            <label class="field" style="margin:0">${o("firetv.pin")}
              <input inputmode="numeric" autocomplete="one-time-code" .value=${s.pin}
                @input=${d=>this.pairing={...s,pin:d.target.value}}
                @keydown=${d=>{d.key==="Enter"&&s.pin.trim()&&a()}} /></label>
            <button class="action primary" ?disabled=${!s.pin.trim()} @click=${a}>${o("firetv.pair")}</button>
            <button class="action" @click=${()=>this.pairing=null}>${o("cancel")}</button>
          </div>`:n?l`<div class="actions-row">
              ${!e.paired||e.refused?l`<button class="action primary" @click=${async()=>{try{await this.api.firetvPin(t.id),this.pairing={device:t.id,pin:"",shown:!0}}catch(d){this.pairing={device:t.id,pin:"",shown:!1,message:d.message}}}}>${g("mdi:television-play")} ${o("firetv.show_pin")}</button>`:l`<button class="action" @click=${async()=>{await this.api.firetvUnpair(t.id),this.pairing=null,w(this,"ua-changed")}}>${o("firetv.unpair")}</button>`}
            </div>`:p}
      ${s?.message?l`<div class="note">${s.message}</div>`:p}
    </div>`}renderFastKeys(t){let e=t.fast_keys??[],s=this.fast?.device===t.id?this.fast:null,n=t.fast_commands,a=s&&s.index<n.length&&!s.stopped?n[s.index]:null;return l`<div class="fast-keys" data-fast-keys>
      <div class="note"><b>${o("fast.title")}</b> · ${e.length?o("fast.some",{keys:e.map(d=>E(d)).join(", ")}):t.firetv?.available?o("fast.or"):o("fast.none")}</div>
      ${s?l`<div class="actions-row fast-progress">
            ${n.map((d,c)=>l`<span class="chip ${s.results[d]===!0?"on":s.results[d]===!1?"missed":c===s.index&&a?"current":""}"
              title=${s.results[d]===!0?o("fast.got"):s.results[d]===!1?o("fast.missed"):""}>${E(d)}</span>`)}
          </div>
          ${a?l`<div class="fast-prompt">${g("mdi:remote")}<div><b>${o("fast.press",{key:E(a)})}</b>
                <div class="sub">${o("fast.wait",{seconds:6})}</div></div></div>
                <div class="actions-row"><button class="action" @click=${()=>this.fast={...s,stopped:!0}}>${o("fast.stop")}</button></div>`:l`<div class="note">${s.error??o("fast.done",{count:Object.values(s.results).filter(Boolean).length})}</div>
                <div class="actions-row"><button class="action" @click=${()=>this.fast=null}>${o("close")}</button></div>`}`:this.room.permissions.learn?l`<div class="actions-row">
              <button class="action ${t.firetv?.available?"":"primary"}" @click=${()=>this.learnFast(t)}>${g("mdi:flash")} ${o("fast.learn")}</button>
              ${e.length?l`<button class="action danger" @click=${async()=>{await this.api.forgetFastKeys(t.id),w(this,"ua-changed")}}>${o("fast.forget")}</button>`:p}
            </div>`:p}
    </div>`}async learnFast(t){let e=t.fast_commands??[];this.fast={device:t.id,index:0,results:{},stopped:!1};for(let s=0;s<e.length&&!(!this.fast||this.fast.stopped);s++){this.fast={...this.fast,index:s};let n=!1;try{n=(await this.api.learnFastKey(t.id,e[s])).learned}catch(a){this.fast={...this.fast,stopped:!0,error:a.message};return}if(!this.fast)return;this.fast={...this.fast,results:{...this.fast.results,[e[s]]:n}}}this.fast&&(this.fast={...this.fast,index:e.length}),w(this,"ua-changed")}renderDevice(t){let e=this.room.permissions,s=this.allCommands(t),n=s.filter(c=>t.commands[c]).length,a=s.filter(c=>!t.commands[c]),d=this.open===t.id;return l`<div class="list">
      <div class="row" @click=${()=>this.open=d?null:t.id} style="cursor:pointer">
        <ha-icon .icon=${"mdi:"+{tv:"television",soundbar:"soundbar",av_receiver:"audio-video",streamer:"cast",projector:"projector",fan:"fan"}[t.type]||"mdi:remote"}></ha-icon>
        <div class="grow">${t.name}<div class="sub">${z(t.type)} · ${t.backend==="network"?o("net.from",{entity:t.remote_entity??t.entity_id??""}):t.transmitter??o("device.none")}</div></div>
        <span class="pill ${a.length?"warn":"ok"}">${n}/${s.length}</span>
      </div>
      ${d&&t.backend==="network"?this.renderNetwork(t,s):p}
      ${d&&t.backend!=="network"?l`
          ${e.edit?l`<label class="field">${o("device.transmitter")}
                <select @change=${c=>this.updateDevice(t,{transmitter:c.target.value})}>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>l`<option value=${c.entity_id} ?selected=${c.entity_id===t.transmitter}>${c.name}</option>`)}
                </select></label>
              <label class="field">${o("device.fallback")}
                <select @change=${c=>this.updateDevice(t,{fallback_transmitter:c.target.value||null})}>
                  <option value="">${o("device.none")}</option>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>l`<option value=${c.entity_id} ?selected=${c.entity_id===t.fallback_transmitter}>${c.name}</option>`)}
                </select></label>`:p}
          ${t.code_set?l`<div class="note">${o("device.bound_to")}: ${t.code_set.name} (${t.code_set.licence})</div>`:p}
          ${e.learn?l`<div class="actions-row">
                <button class="action primary" ?disabled=${!a.length} @click=${()=>w(this,"ua-open-learn",{deviceId:t.id,commands:a})}>${o("codes.guided")} (${a.length})</button>
                <button class="action" @click=${()=>w(this,"ua-open-library",{deviceId:t.id})}>${o("codes.library")}</button>
                <button class="action" @click=${()=>w(this,"ua-open-train",{deviceId:t.id})}>${o("codes.train")}</button>
                <button class="action" @click=${()=>w(this,"ua-open-paste",{deviceId:t.id,command:""})}>+ ${o("codes.paste")}</button>
              </div>`:p}
          <div>
            ${s.map(c=>{let h=t.commands[c];return l`<div class="row">
                <div class="grow">${E(c)}<div class="sub">${h?`${this.sourceLabel(h.source)}${h.label?` \xB7 ${h.label}`:""}`:o("device.missing")}</div></div>
                ${e.learn?l`${t.transmitter?.startsWith("remote.")?l`<button class="action" @click=${()=>w(this,"ua-open-learn",{deviceId:t.id,commands:[c]})}>${o("codes.learn")}</button>`:p}
                    <button class="action" @click=${()=>w(this,"ua-open-paste",{deviceId:t.id,command:c})}>${o("codes.paste")}</button>
                    ${h?l`<button class="action danger" @click=${()=>this.clear(t,c)}>${o("codes.clear")}</button>`:p}`:p}
              </div>`})}
          </div>
          ${e.edit?l`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(t)}>${o("device.delete")}</button></div>`:p}`:p}
    </div>`}async updateDevice(t,e){await this.api.updateDevice(t.id,e),w(this,"ua-changed")}async clear(t,e){await this.api.clearCode(t.id,e),w(this,"ua-changed")}async removeDevice(t){await this.api.deleteDevice(t.id),this.open=null,w(this,"ua-changed")}render(){let t=this.room.setup?.devices??[];return l`
      ${t.map(e=>this.renderDevice(e))}
      ${this.room.permissions.edit?l`<div class="actions-row"><button class="action primary" @click=${()=>w(this,"ua-open-add")}>+ ${o("device.add")}</button></div>`:p}`}};A.styles=N,u([b({attribute:!1})],A.prototype,"api",2),u([b({attribute:!1})],A.prototype,"room",2),u([b({attribute:!1})],A.prototype,"transmitters",2),u([b({attribute:!1})],A.prototype,"deviceCommands",2),u([m()],A.prototype,"open",2),u([m()],A.prototype,"editing",2),u([m()],A.prototype,"pairing",2),u([m()],A.prototype,"fast",2),A=u([x("ua-devices-panel")],A);var R=class extends k{constructor(){super(...arguments);this.transmitters=[];this.templates=[];this.actions=[];this.newEntity="";this.dirtyActions=!1}willUpdate(t){t.has("room")&&!this.dirtyActions&&(this.actions=structuredClone(this.room.actions??[]))}async save(t){await this.api.updateRoom(this.room.area_id,t),w(this,"ua-changed")}renderRoles(){let t=this.room.setup,e=t.devices;return l`<h3>${o("roles.title")}</h3>
      <div class="note">${o("roles.note")}</div>
      <div class="list">
        ${Fe.map(s=>l`<div class="row">
          <div class="grow">${Y(s)}</div>
          <select style="max-width:55%" @change=${n=>this.save({roles:{...t.role_overrides,[s]:n.target.value||null}})}>
            <option value="" ?selected=${!t.role_overrides[s]}>${o("roles.auto")}${this.room.roles[s]?` (${e.find(n=>n.id===this.room.roles[s])?.name??"action"})`:""}</option>
            ${e.map(n=>l`<option value=${n.id} ?selected=${t.role_overrides[s]===n.id}>${n.name}</option>`)}
            <option value="off" ?selected=${t.role_overrides[s]==="off"}>${o("roles.off")}</option>
            ${s==="power"?this.room.actions.map(n=>l`<option value=${"action:"+n.id} ?selected=${t.role_overrides[s]==="action:"+n.id}>${n.name}</option>`):p}
          </select>
        </div>`)}
      </div>`}renderLights(){let t=this.room.setup.lights,e=new Set(t.exclude),s=(n,a)=>this.save({lights:{enabled:n,exclude:[...a]}});return l`<h3>${o("lights.setup")}</h3>
      <div class="note">${o("lights.setup_note")}</div>
      <div class="list" data-setup="lights">
        <label class="row"><div class="grow">${o("lights.show")}</div>
          <input type="checkbox" style="width:auto" .checked=${t.enabled} @change=${n=>s(n.target.checked,e)} /></label>
        ${t.found.length?t.found.map(n=>l`<label class="row" style=${t.enabled?"":"opacity:.45"}>
              ${g(n.icon)}<div class="grow">${n.name}<div class="sub">${n.entity_id}</div></div>
              <input type="checkbox" style="width:auto" ?disabled=${!t.enabled} .checked=${!e.has(n.entity_id)} @change=${a=>{let d=new Set(e);a.target.checked?d.delete(n.entity_id):d.add(n.entity_id),s(t.enabled,d)}} /></label>`):l`<div class="row"><div class="grow note">${o("lights.none")}</div></div>`}
      </div>`}renderPlugs(){let{enabled:t,found:e,show:s,hide:n}=this.room.setup.plugs,a=(d,c,h)=>{let v=f=>f.filter(_=>_!==d);return this.save({plugs:{enabled:t,show:h&&!c?[...v(s),d]:v(s),hide:!h&&c?[...v(n),d]:v(n)}})};return l`<h3>${o("plugs.setup")}</h3>
      <div class="note">${o("plugs.setup_note")}</div>
      <div class="list" data-setup="plugs">
        <label class="row"><div class="grow">${o("plugs.show")}</div>
          <input type="checkbox" style="width:auto" .checked=${t} @change=${d=>this.save({plugs:{enabled:d.target.checked,show:s,hide:n}})} /></label>
        ${e.length?e.map(d=>l`<label class="row" style=${t?"":"opacity:.45"}>
              ${g(d.icon)}<div class="grow">${d.name}<div class="sub">${d.entity_id}</div></div>
              <input type="checkbox" style="width:auto" ?disabled=${!t} .checked=${d.shown}
                @change=${c=>a(d.entity_id,d.suggested,c.target.checked)} /></label>`):l`<div class="row"><div class="grow note">${o("plugs.none")}</div></div>`}
      </div>`}renderControls(){let t=this.room.setup.entities,e=this.hass?.states??{},s=d=>String(e[d]?.attributes?.friendly_name??d),n=()=>{let d=this.newEntity.trim();!/^[a-z0-9_]+\.[a-z0-9_]+$/.test(d)||t.includes(d)||(this.newEntity="",this.save({entities:[...t,d]}))},a=Object.keys(e).filter(d=>!t.includes(d)).sort();return l`<h3>${o("controls.setup")}</h3>
      <div class="note">${o("controls.setup_note")}</div>
      <div class="list" data-setup="controls">
        ${t.map((d,c)=>l`<div class="row">
          <div class="grow">${s(d)}<div class="sub">${d}</div></div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${c===0} @click=${()=>{let h=[...t];h.splice(c-1,0,...h.splice(c,1)),this.save({entities:h})}}>${g("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("delete")} @click=${()=>this.save({entities:t.filter(h=>h!==d)})}>${g("mdi:close")}</button>
        </div>`)}
        <div class="row">
          <input list="ua-entities" placeholder="switch.kettle" aria-label=${o("controls.pick")} .value=${this.newEntity}
            @input=${d=>this.newEntity=d.target.value}
            @keydown=${d=>{d.key==="Enter"&&n()}} />
          <datalist id="ua-entities">${a.map(d=>l`<option value=${d}>${s(d)}</option>`)}</datalist>
          <button class="action primary" ?disabled=${!this.newEntity.trim()} @click=${n}>${o("controls.add")}</button>
        </div>
      </div>`}renderActions(){let t=this.room.setup.devices,e=s=>{this.actions=s,this.dirtyActions=!0};return l`<h3>${o("actions.title")}</h3>
      ${this.actions.map((s,n)=>l`<div class="list" style="padding:8px 10px">
        <label class="field">${o("actions.name")}<input .value=${s.name} @input=${a=>{s.name=a.target.value,e([...this.actions])}} /></label>
        ${s.steps.map((a,d)=>l`<div class="row">
          ${a.type==="command"?l`<select @change=${c=>{a.device_id=c.target.value,e([...this.actions])}}>
                  ${t.map(c=>l`<option value=${c.id} ?selected=${c.id===a.device_id}>${c.name}</option>`)}</select>
                <input .value=${a.command??""} placeholder="power" @input=${c=>{a.command=c.target.value,e([...this.actions])}} />`:a.type==="service"?l`<input .value=${a.service??""} placeholder="scene.turn_on" @input=${c=>{a.service=c.target.value,e([...this.actions])}} />
                  <input .value=${a.data?JSON.stringify(a.data):""} placeholder='{"entity_id": "scene.movie"}' @change=${c=>{try{a.data=JSON.parse(c.target.value||"{}"),e([...this.actions])}catch{}}} />`:l`<input type="number" .value=${String(a.ms??500)} @input=${c=>{a.ms=Number(c.target.value),e([...this.actions])}} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${o("delete")} @click=${()=>{s.steps.splice(d,1),e([...this.actions])}}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
        </div>`)}
        <div class="actions-row">
          <button class="action" @click=${()=>{s.steps.push({type:"command",device_id:t[0]?.id,command:"power"}),e([...this.actions])}}>${o("actions.add_command")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"service",service:"",data:{}}),e([...this.actions])}}>${o("actions.add_service")}</button>
          <button class="action" @click=${()=>{s.steps.push({type:"delay",ms:500}),e([...this.actions])}}>${o("actions.add_delay")}</button>
          <button class="action danger" @click=${()=>{this.actions.splice(n,1),e([...this.actions])}}>${o("delete")}</button>
        </div>
      </div>`)}
      <div class="actions-row">
        <button class="action" @click=${()=>e([...this.actions,{id:"",name:"All on",icon:"mdi:power",steps:[]}])}>+ ${o("actions.add")}</button>
        <button class="action primary" ?disabled=${!this.dirtyActions} @click=${async()=>{await this.save({actions:this.actions.map(s=>({...s,id:s.id||void 0}))}),this.dirtyActions=!1}}>${o("save")}</button>
      </div>`}renderReceivers(){let t=new Set(this.room.setup.receivers);return l`<h3>${o("receivers.title")}</h3>
      <div class="list">
        ${this.transmitters.filter(e=>e.role==="receiver").map(e=>l`<div class="row">
          <div class="grow">${e.name}<div class="sub">${e.area_name??""}</div></div>
          <input type="checkbox" style="width:auto" .checked=${t.has(e.entity_id)} @change=${s=>{let n=s.target.checked,a=[...t].filter(d=>d!==e.entity_id);n&&a.push(e.entity_id),this.save({receivers:a})}} />
        </div>`)}
      </div>`}renderPermissions(){let t=this.room.setup.room_permissions,e=s=>l`<div class="row">
      <div class="grow">${o(`perms.${s}`)}</div>
      <select style="max-width:55%" @change=${n=>this.save({permissions:{...t,[s]:{mode:n.target.value,users:t[s]?.users??[]}}})}>
        ${["inherit","admins","everyone","selected"].map(n=>l`<option value=${n} ?selected=${(t[s]?.mode??"inherit")===n}>${o(`perms.${n}`)}</option>`)}
      </select></div>`;return l`<h3>${o("perms.title")}</h3><div class="list">${e("learn")}${e("edit")}</div>`}render(){return!this.room.setup||!this.room.permissions.edit?l``:l`${this.renderRoles()}${this.renderLights()}${this.renderPlugs()}${this.renderControls()}${this.renderActions()}${this.renderReceivers()}
      <h3>${o("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${t=>this.save({default_template:t.target.value||null})}>
          ${this.templates.filter(t=>t.owner===null).map(t=>l`<option value=${t.id} ?selected=${t.id===(this.room.setup.default_template??"builtin:full")}>${t.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin?this.renderPermissions():p}`}};R.styles=N,u([b({attribute:!1})],R.prototype,"api",2),u([b({attribute:!1})],R.prototype,"room",2),u([b({attribute:!1})],R.prototype,"transmitters",2),u([b({attribute:!1})],R.prototype,"templates",2),u([b({attribute:!1})],R.prototype,"hass",2),u([m()],R.prototype,"actions",2),u([m()],R.prototype,"newEntity",2),u([m()],R.prototype,"dirtyActions",2),R=u([x("ua-room-panel")],R);var L=class extends k{constructor(){super(...arguments);this.path="www/tv_soundbar_remote_dashboard.yaml";this.stateEntity="input_text.ir_remote_state";this.yaml="";this.preview=null;this.message=""}data(){return this.yaml?{dashboard_yaml:this.yaml,state_entity:this.stateEntity}:{dashboard_path:this.path,state_entity:this.stateEntity}}render(){return l`<h3>${o("migrate.title")}</h3>
      <div class="note">Reads the old button-card dashboard and its learned-state helper. Nothing old is changed; codes stay in the Broadlink and are sent by name.</div>
      <label class="field">${o("migrate.path")}<input .value=${this.path} @input=${t=>this.path=t.target.value} /></label>
      <details><summary class="note">…or paste the dashboard YAML</summary>
        <textarea .value=${this.yaml} @input=${t=>this.yaml=t.target.value}></textarea>
      </details>
      <label class="field">${o("migrate.state")}<input .value=${this.stateEntity} @input=${t=>this.stateEntity=t.target.value} /></label>
      <div class="actions-row">
        <button class="action" @click=${async()=>{this.message="";try{this.preview=await this.api.migratePreview(this.data())}catch(t){this.message=t.message}}}>${o("migrate.preview")}</button>
        <button class="action primary" ?disabled=${!this.preview} @click=${async()=>{try{await this.api.migrateRun({...this.data(),area_id:this.room.area_id}),this.message=o("migrate.done"),w(this,"ua-changed")}catch(t){this.message=t.message}}}>${o("migrate.run")}</button>
      </div>
      ${this.message?l`<div class="note">${this.message}</div>`:p}
      ${this.preview?.devices.map(t=>l`<div class="list">
        <div class="row"><div class="grow"><b>${t.device}</b> · ${z(t.type)}<div class="sub">${t.remote_entity} · ${o("migrate.learned",{learned:t.commands.filter(e=>e.learned).length,total:t.commands.length})}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${t.commands.map(e=>l`<span class="pill ${e.learned?"ok":"warn"}">${E(e.command)}</span>`)}</div>
      </div>`)}`}};L.styles=N,u([b({attribute:!1})],L.prototype,"api",2),u([b({attribute:!1})],L.prototype,"room",2),u([m()],L.prototype,"path",2),u([m()],L.prototype,"stateEntity",2),u([m()],L.prototype,"yaml",2),u([m()],L.prototype,"preview",2),u([m()],L.prototype,"message",2),L=u([x("ua-import-panel")],L);var B=class extends k{constructor(){super();this.narrow=!1;this.card=document.createElement("remote-ua-card"),this.card.setConfig({type:"custom:remote-ua-card"})}willUpdate(t){t.has("hass")&&this.hass&&(this.card.hass=this.hass)}toggleMenu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){return l`
      <div class="toolbar">
        ${this.narrow?l`<button class="menu" aria-label="Sidebar" @click=${this.toggleMenu}>${g("mdi:menu")}</button>`:l`<span style="width:4px"></span>`}
        <div>${this.panel?.config?.title??"Remote"}</div>
      </div>
      <div class="scroller"><div class="content">${this.card}</div></div>`}};B.styles=tt`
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
  `,u([b({attribute:!1})],B.prototype,"hass",2),u([b({type:Boolean})],B.prototype,"narrow",2),u([b({attribute:!1})],B.prototype,"panel",2),B=u([x("remote-ua-panel")],B);var je="0.2.11",qe=1e3,re=300,Ke=4e3,Vt="remote_ua.pinned_room";function We(){try{return window.localStorage.getItem(Vt)}catch{return null}}function Ye(r){try{r?window.localStorage.setItem(Vt,r):window.localStorage.removeItem(Vt)}catch{}}var ae="remote_ua.firetv_later";function Ge(){try{return JSON.parse(window.localStorage.getItem(ae)??"[]")}catch{return[]}}function Je(r){try{window.localStorage.setItem(ae,JSON.stringify(r))}catch{}}var $=class extends k{constructor(){super(...arguments);this.config={type:"custom:remote-ua-card"};this.tab="room";this.editing=!1;this.editTab="layout";this.learnMode=!1;this.dialog=null;this.transmitters=[];this.heard=null;this.toast="";this.flash=null;this.confirming=null;this.draft=null;this.templateName="";this.templateShared=!1;this.pinned=We();this.denied=!1;this.found=null;this.ftPair=null;this.ftLater=Ge();this.repeatRun=0;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.presses=new ft(this,{fire:(t,e,s,n)=>this.fire(t,e,s,!n),stop:t=>{this.stopRepeat(),t.classList.remove("pressed")}})}static getStubConfig(){return{}}setConfig(t){this.config={...t}}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:10}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.presses.attach(),this.api&&this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),this.unsubEvents?.(),this.unsubEvents=void 0,this.presses.detach()}willUpdate(t){t.has("hass")&&this.hass&&(this.api?this.api.setHass(this.hass):(this.api=new gt(this.hass),this.refresh(),this.subscribe()))}async subscribe(){if(!(!this.api||this.unsubEvents))try{this.unsubEvents=await this.api.subscribe(t=>{t.type==="changed"&&(!t.area_id||t.area_id===this.areaId)&&this.loadRoom(),t.type==="remote_heard"&&(this.heard=t)})}catch{}}async refresh(){if(!this.api)return;try{this.overview=await this.api.overview(),this.denied=!1}catch(n){if(n.code==="unauthorized"){this.denied=!0;return}this.showToast(n.message);return}let t=this.overview.rooms,e=this.config.room??this.pinned??void 0;if(this.guess=void 0,!e)try{this.guess=await this.api.guess()}catch{}let s=e??this.guess?.area_id??this.areaId??this.overview.user.last_room??t.find(n=>n.configured)?.area_id??t[0]?.area_id;this.areaId=t.some(n=>n.area_id===s)?s:t[0]?.area_id,await this.loadRoom()}async loadRoom(){if(!this.api||!this.areaId)return;let t=await this.api.room(this.areaId);if(this.room=t,this.tab!=="room"&&!t.devices.some(e=>e.id===this.tab)&&(this.tab="room"),(t.permissions.edit||t.permissions.learn)&&!this.transmitters.length&&(this.transmitters=await this.api.transmitters()),!t.permissions.edit&&!t.permissions.learn&&(this.learnMode=!1),this.found=null,t.permissions.edit)try{this.found=await this.api.suggestions(t.area_id)}catch{}}async addFound(t){if(!(!this.api||!this.room))try{let e=t.kind==="broadlink"?await this.api.createDevice(this.room.area_id,{name:t.name,device_type:t.type,backend:"broadlink",transmitter:t.remote_entity,broadlink_device:t.broadlink_device,import_learned:!0}):await this.api.createDevice(this.room.area_id,{name:t.name,device_type:t.type,backend:"network",entity_id:t.entity_id});this.showToast(o("found.added",{name:t.name,count:e.commands})),await this.refresh()}catch(e){this.showToast(e.message)}}renderFound(){let t=this.found??[];return l`<div class="found">
      <h3>${o("found.title")}</h3>
      <div class="note">${o("found.note")}</div>
      <div class="list">
        ${t.map(e=>l`<div class="row" data-found=${e.kind==="broadlink"?`${e.remote_entity}:${e.broadlink_device}`:e.entity_id}>
          ${g(e.kind==="broadlink"?"mdi:remote":"mdi:lan")}
          <div class="grow">${e.name}
            <div class="note">${e.kind==="broadlink"?o("found.learned",{count:e.learned??0,remote:e.remote_entity??""}):o("found.network")}${e.here||!e.area_name?"":` \xB7 ${o("found.in",{room:e.area_name})}`}</div>
          </div>
          <button class="action primary" @click=${()=>this.addFound(e)}>${o("found.add")}</button>
        </div>`)}
      </div>
      <div class="actions-row"><button class="action" @click=${()=>{this.editing=!0,this.editTab="devices",this.openAdd()}}>${o("found.other")}</button></div>
    </div>`}async pickRoom(t){this.areaId=t,this.tab="room",this.draft=null,this.guess=void 0,await this.api?.updateUser({last_room:t,manual:!0}),await this.loadRoom()}showToast(t){this.toast=t,window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast="",3500)}handlers(){return{learnMode:this.learnMode,flash:this.flash,states:this.hass?.states,confirming:this.confirming,dim:(t,e)=>{!this.api||!this.room||this.api.control(this.room.area_id,t,"brightness",e).catch(s=>this.showToast(s.message))},down:(t,e)=>this.presses.down(t,e),move:t=>this.presses.move(t),up:t=>this.presses.up(t),cancel:t=>this.presses.cancel(t),activate:t=>this.fire(t,void 0,!1)}}fire(t,e,s,n=!0){if(!this.api||!this.room)return;if(t.target){if(t.available===!1)return;let v=this.confirming===t.target;if(this.askConfirm(t.confirm&&!v?t.target:null),t.confirm&&!v)return;this.api.control(this.room.area_id,t.target,t.action).catch(f=>this.showToast(f.message)),navigator.vibrate?.(10),this.blink(e);return}if(t.action_id){this.api.runAction(this.room.area_id,t.action_id).catch(v=>this.showToast(v.message)),this.blink(e);return}if(!t.device_id||!t.command)return;if(this.learnMode){this.dialog={kind:"learn",deviceId:t.device_id,commands:[t.command]};return}if(!t.available)return;let a=()=>this.api.send(t.device_id,t.command).catch(v=>{this.stopRepeat(),this.showToast(v.message)});this.stopRepeat();let d=a();if(navigator.vibrate?.(10),!s||!e){this.blink(e);return}e.classList.add("pressed");let c=this.repeatRun,h=(v,f,_)=>{v.then(()=>{if(c!==this.repeatRun)return;let S=Math.max(0,_-(performance.now()-f));this.repeatTimer=window.setTimeout(()=>h(a(),performance.now(),re),S)})};h(d,performance.now(),n?qe:re)}askConfirm(t){window.clearTimeout(this.confirmTimer),this.confirming=t,t&&(this.confirmTimer=window.setTimeout(()=>this.confirming=null,Ke))}blink(t){t&&(t.classList.add("pressed"),window.setTimeout(()=>{t.classList.remove("pressed")},150))}stopRepeat(){this.repeatRun++,this.repeatTimer!==void 0&&(window.clearTimeout(this.repeatTimer),this.repeatTimer=void 0)}get layoutDraft(){return this.draft??structuredClone(this.room?.layout??{sections:[]})}editSection(t,e){let s=this.layoutDraft;e(s.sections[t],s.sections),this.draft={sections:[...s.sections]}}sectionName(t){return t.actions?Y("actions"):t.lights?o("lights.title"):t.plugs?o("plugs.title"):t.entities?o("controls.title"):t.role?Y(t.role):this.room?.devices.find(e=>e.id===t.device_id)?.name??t.title??t.id}async saveLayout(){!this.api||!this.room||!this.draft||(await this.api.saveLayout(this.room.area_id,this.draft),this.draft=null,this.showToast(o("layout.saved")),await this.refresh())}async saveDefaultLayout(){if(!(!this.api||!this.room))try{await this.api.saveDefaultLayout(this.room.area_id,this.layoutDraft),this.draft=null,this.showToast(o("layout.saved_default")),await this.refresh()}catch(t){this.showToast(t.message)}}async saveTemplate(){if(!(!this.api||!this.room))try{let t=await this.api.saveTemplate({name:this.templateName,kind:this.room.template.kind==="room"?"room":"role",shared:this.templateShared,area_id:this.room.area_id,layout:this.layoutDraft});await this.api.chooseTemplate(this.room.area_id,t.id),this.templateName="",this.draft=null,await this.refresh()}catch(t){this.showToast(t.message)}}renderLayoutEditor(){let t=this.room,e=this.layoutDraft,s=(this.overview?.templates??[]).filter(n=>n.kind!=="room"||n.area_id===t.area_id);return l`
      <label class="field">${o("layout.template")}
        <select @change=${async n=>{await this.api.chooseTemplate(t.area_id,n.target.value),this.draft=null,await this.loadRoom()}}>
          ${s.map(n=>l`<option value=${n.id} ?selected=${n.id===t.template.id}>${n.name}${n.owner===null?"":" (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${t.template.shared?o("layout.following"):o("layout.mine")}</div>
      <div class="list">
        ${e.sections.map((n,a)=>l`<div class="row" data-layout-row=${n.id}>
          <div class="grow" style=${n.hidden?"opacity:.45":""}>${this.sectionName(n)}${n.hidden?l` <span class="pill">${o("layout.hidden")}</span>`:p}</div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${a===0} @click=${()=>this.editSection(a,(d,c)=>c.splice(a-1,0,...c.splice(a,1)))}>${g("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("layout.down")} ?disabled=${a===e.sections.length-1} @click=${()=>this.editSection(a,(d,c)=>c.splice(a+1,0,...c.splice(a,1)))}>${g("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${n.hidden?o("layout.show"):o("layout.hide")} @click=${()=>this.editSection(a,d=>d.hidden=!d.hidden)}>${g(n.hidden?"mdi:eye-off":"mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${o("layout.save")}</button>
        ${t.permissions.edit?l`<button class="action" @click=${this.saveDefaultLayout}>${o("layout.save_default")}</button>`:p}
      </div>
      <h3>${o("layout.save_template")}</h3>
      <label class="field">${o("device.name")}<input .value=${this.templateName} @input=${n=>this.templateName=n.target.value} /></label>
      ${t.permissions.edit?l`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${n=>this.templateShared=n.target.checked} />${o("layout.shared")}</label>`:p}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${o("save")}</button></div>
      ${this.renderMe()}`}async updateMe(t){await this.api?.updateUser(t),this.overview=await this.api.overview()}renderMe(){let t=this.overview.user,e=this.room,s=this.guess,n=s?.area_sensors??[];return l`<h3>${o("me.title")}</h3>
      ${s?.room?l`<div class="note">${o("me.now",{room:s.room,level:s.guess.level})}</div>`:p}
      <label class="field">${o("me.hold")}
        <select data-field="hold" @change=${a=>this.updateMe({hold:a.target.value})}>
          ${["guess_on_open","guess_after","sticky"].map(a=>l`<option value=${a} ?selected=${a===t.hold}>${o(`hold.${a}`)}</option>`)}
        </select></label>
      ${t.hold==="guess_after"?l`<label class="field">${o("me.minutes")}<input type="number" min="1" .value=${String(t.hold_minutes)}
            @change=${a=>this.updateMe({hold_minutes:Number(a.target.value)||10})} /></label>`:p}
      ${n.length?l`<label class="field">${o("me.sensor")}
            <select @change=${a=>this.updateMe({area_entity:a.target.value||null})}>
              <option value="">${o("me.sensor_auto")}</option>
              ${n.map(a=>l`<option value=${a} ?selected=${a===t.area_entity}>${a}</option>`)}
            </select></label>`:p}
      ${this.config.room?p:l`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.pinned===e.area_id}
              @change=${a=>{this.pinned=a.target.checked?e.area_id:null,Ye(this.pinned)}} />${o("me.pin",{room:e.name??""})}</label>
            <div class="note">${o("me.pin_note")}</div>`}`}renderHeader(){let t=this.overview?.rooms??[],e=this.room,s=c=>c.configured||c.candidates||c.area_id===this.areaId,n=t.filter(s),a=t.filter(c=>!s(c)),d=e&&(e.permissions.edit||e.permissions.learn);return l`<div class="header">
      ${this.config.room||this.pinned?l`<div class="grow" style="flex:1;font-size:16px">${this.config.title??e?.name??""}${this.pinned&&!this.config.room?l` ${g("mdi:pin")}`:p}</div>`:l`<div class="rooms ${this.guess?.prominent?"prominent":""}" role="tablist" aria-label=${o("room.pick")}>
            ${n.map(c=>l`<button class="chip ${c.area_id===this.areaId?"on":""} ${c.configured?"":"dim"}"
              role="tab" aria-selected=${c.area_id===this.areaId} title=${c.name} @click=${()=>this.pickRoom(c.area_id)}>${this.guess?.applied&&c.area_id===this.areaId?g("mdi:map-marker"):p}${c.name}</button>`)}
            ${a.length?l`<select class="chip more" aria-label=${o("rooms.more")} @change=${c=>{let h=c.target.value;h&&this.pickRoom(h)}}>
                  <option value="" selected>${o("rooms.more")}</option>
                  ${a.map(c=>l`<option value=${c.area_id}>${c.name}</option>`)}
                </select>`:p}
          </div>`}
      ${d&&e?.permissions.learn?l`<button class="icon-btn ${this.learnMode?"on":""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${()=>this.learnMode=!this.learnMode}>${g("mdi:school")}</button>`:p}
      <button class="icon-btn ${this.editing?"on":""}" title=${this.editing?o("edit.done"):o("edit.open")}
        aria-pressed=${this.editing} @click=${()=>{this.editing=!this.editing,this.draft=null}}>${g(this.editing?"mdi:check":"mdi:pencil")}</button>
    </div>`}renderRemote(){let t=this.room,e=this.handlers();if(!t.devices.length&&!t.actions.length){let a=this.found?.length?this.renderFound():p;return t.sections.length?l`${Ht(t.sections,e)}${a}`:a!==p?a:l`<div class="empty">${t.permissions.edit?o("room.empty_can_edit"):o("room.empty")}</div>`}let s=l`<div class="tabs">
      <button class="tab ${this.tab==="room"?"on":""}" @click=${()=>this.tab="room"}>${g("mdi:sofa")}${o("tab.room")}</button>
      ${t.devices.map(a=>l`<button class="tab ${this.tab===a.id?"on":""}" @click=${()=>this.tab=a.id}>${g(a.icon)}${a.name}</button>`)}
    </div>`,n=this.tab==="room"?t.sections:t.devices.find(a=>a.id===this.tab)?.remote??[];return l`${s}${this.tab==="room"?this.renderFocus():p}${Ht(n,e)}`}renderFocus(){let t=this.room,e=t.focus;return!e||e.options.length<2?p:l`<div class="focus" role="radiogroup" aria-label=${o("focus.label")}>
      <span class="focus-label">${o("focus.label")}</span>
      ${e.options.map(s=>{let n=t.devices.find(d=>d.id===s),a=s===e.device_id;return l`<button class="chip ${a?"on":""}" role="radio" aria-checked=${a}
          @click=${async()=>{a||!this.api||(await this.api.setFocus(t.area_id,s),await this.loadRoom())}}>${g(n?.icon??"mdi:television")}${n?.name??s}</button>`})}
    </div>`}renderEdit(){let t=this.room,e=[["layout",o("edit.layout"),!0],["devices",o("edit.devices"),t.permissions.edit||t.permissions.learn],["room",o("edit.room"),t.permissions.edit],["import",o("edit.import"),t.permissions.admin]],s=Object.fromEntries(Object.entries(this.overview?.device_types??{}).map(([n,a])=>[n,a.commands]));return l`<div class="panel">
      ${this.found?.length&&(t.devices.length||t.actions.length)?this.renderFound():p}
      <div class="tabs">${e.filter(([,,n])=>n).map(([n,a])=>l`<button class="tab ${this.editTab===n?"on":""}" @click=${()=>this.editTab=n}>${a}</button>`)}</div>
      ${this.editTab==="layout"?this.renderLayoutEditor():p}
      ${this.editTab==="devices"?l`<ua-devices-panel .api=${this.api} .room=${t} .transmitters=${this.transmitters} .deviceCommands=${s}></ua-devices-panel>`:p}
      ${this.editTab==="room"?l`<ua-room-panel .api=${this.api} .hass=${this.hass} .room=${t} .transmitters=${this.transmitters} .templates=${this.overview?.templates??[]}></ua-room-panel>`:p}
      ${this.editTab==="import"?l`<ua-import-panel .api=${this.api} .room=${t}></ua-import-panel>`:p}
    </div>`}renderDialog(){let t=this.dialog,e=this.room;if(!t||!e)return p;let s="deviceId"in t?e.setup?.devices.find(a=>a.id===t.deviceId):void 0,n={api:this.api,room:e,transmitters:this.transmitters};switch(t.kind){case"add":return l`<ua-add-device .api=${n.api} .room=${e} .transmitters=${this.transmitters} .suggestions=${t.suggestions}></ua-add-device>`;case"learn":return s?l`<ua-learn .api=${n.api} .room=${e} .transmitters=${this.transmitters} .device=${s} .commands=${t.commands}></ua-learn>`:p;case"paste":return s?l`<ua-paste .api=${n.api} .room=${e} .device=${s} .command=${t.command}></ua-paste>`:p;case"library":return s?l`<ua-library .api=${n.api} .room=${e} .device=${s}></ua-library>`:p;case"train":return s?l`<ua-train .api=${n.api} .room=${e} .transmitters=${this.transmitters} .device=${s}></ua-train>`:p}}async openAdd(){if(!this.api||!this.room)return;let t=[];try{t=await this.api.suggestions(this.room.area_id)}catch{}this.dialog={kind:"add",suggestions:t}}missingFor(t){return this.room?.devices.find(e=>e.id===t)?.missing??[]}renderFireTvBanner(){let t=this.room?.devices.find(d=>d.firetv_pair&&(!this.ftLater.includes(d.id)||this.ftPair?.device===d.id));if(!t||!this.api)return p;let e=this.ftPair?.device===t.id?this.ftPair:null,s=async()=>{this.ftPair={device:t.id,pin:"",shown:!1,busy:!0};try{await this.api.firetvPin(t.id),this.ftPair={device:t.id,pin:"",shown:!0}}catch(d){this.ftPair={device:t.id,pin:"",shown:!1,message:d.message}}},n=async()=>{if(e){this.ftPair={...e,busy:!0};try{await this.api.firetvPair(t.id,e.pin.trim()),this.ftPair=null,this.showToast(o("firetv.paired")),await this.loadRoom()}catch(d){this.ftPair={...e,busy:!1,message:d.message}}}},a=()=>{this.ftLater=[...this.ftLater.filter(d=>d!==t.id),t.id],Je(this.ftLater),this.ftPair=null};return l`<div class="banner firetv" data-firetv-banner>
      ${g("mdi:television-play")}
      <div class="grow">
        <div>${o("firetv.banner",{name:t.name})}</div>
        ${e?.shown?l`<div class="actions-row">
              <label class="field" style="margin:0">${o("firetv.pin")}
                <input inputmode="numeric" autocomplete="one-time-code" .value=${e.pin}
                  @input=${d=>this.ftPair={...e,pin:d.target.value}}
                  @keydown=${d=>{d.key==="Enter"&&e.pin.trim()&&n()}} /></label>
              <button class="action primary" ?disabled=${!e.pin.trim()||e.busy} @click=${n}>${o("firetv.pair")}</button>
              <button class="action" @click=${()=>this.ftPair=null}>${o("cancel")}</button>
            </div>`:l`<div class="actions-row">
              <button class="action primary" ?disabled=${e?.busy} @click=${s}>${o("firetv.show_pin")}</button>
              <button class="action" @click=${a}>${o("heard.dismiss")}</button>
            </div>`}
        ${e?.message?l`<div class="note">${e.message}</div>`:p}
      </div>
    </div>`}render(){return this.denied?l`<ha-card><div class="empty denied">${g("mdi:lock")}<div>${o("access.denied")}</div></div></ha-card>`:this.room?l`<ha-card
      @ua-changed=${()=>{this.loadRoom()}}
      @ua-dialog-closed=${t=>{this.dialog=null,t.detail?.changed&&this.loadRoom()}}
      @ua-open-add=${()=>{this.openAdd()}}
      @ua-open-learn=${t=>this.dialog={kind:"learn",deviceId:t.detail.deviceId,commands:t.detail.commands??this.missingFor(t.detail.deviceId)}}
      @ua-open-paste=${t=>this.dialog={kind:"paste",deviceId:t.detail.deviceId,command:t.detail.command}}
      @ua-open-library=${t=>this.dialog={kind:"library",deviceId:t.detail.deviceId}}
      @ua-open-train=${t=>this.dialog={kind:"train",deviceId:t.detail.deviceId}}
    >
      ${this.guess?.prominent&&!this.pinned&&!this.config.room?l`<div class="banner unsure">${g("mdi:map-marker-question")}<span class="grow">${o("guess.unsure")}</span></div>
          ${this.guess.area_sensors.length&&!this.guess.signals.bermuda_entity?l`<label class="field phone">${o("guess.phone")}
                <select @change=${async t=>{let e=t.target.value;e&&(await this.updateMe({area_entity:e}),await this.refresh())}}>
                  <option value="">${o("guess.phone_none")}</option>
                  ${this.guess.area_sensors.map(t=>l`<option value=${t}>${this.hass?.states?.[t]?.attributes?.friendly_name??t}</option>`)}
                </select></label>`:p}`:p}
      ${this.renderHeader()}
      ${this.heard?l`<div class="banner"><span class="grow">${o("heard.banner",{room:this.heard.room,protocol:this.heard.protocol})}</span>
            <button class="action primary" @click=${async()=>{await this.pickRoom(this.heard.area_id),this.heard=null,this.editing=!0,this.openAdd()}}>${o("heard.setup")}</button>
            <button class="action" @click=${()=>this.heard=null}>${o("heard.dismiss")}</button></div>`:p}
      ${this.editing?p:this.renderFireTvBanner()}
      ${this.renderRemote()}
      ${this.editing?this.renderEdit():p}
      ${this.toast?l`<div class="toast" role="status">${this.toast}</div>`:p}
      ${this.renderDialog()}
    </ha-card>`:l`<ha-card><div class="empty">…</div></ha-card>`}};$.styles=N,u([b({attribute:!1})],$.prototype,"hass",2),u([m()],$.prototype,"config",2),u([m()],$.prototype,"overview",2),u([m()],$.prototype,"room",2),u([m()],$.prototype,"areaId",2),u([m()],$.prototype,"tab",2),u([m()],$.prototype,"editing",2),u([m()],$.prototype,"editTab",2),u([m()],$.prototype,"learnMode",2),u([m()],$.prototype,"dialog",2),u([m()],$.prototype,"transmitters",2),u([m()],$.prototype,"heard",2),u([m()],$.prototype,"toast",2),u([m()],$.prototype,"flash",2),u([m()],$.prototype,"confirming",2),u([m()],$.prototype,"draft",2),u([m()],$.prototype,"templateName",2),u([m()],$.prototype,"templateShared",2),u([m()],$.prototype,"guess",2),u([m()],$.prototype,"pinned",2),u([m()],$.prototype,"denied",2),u([m()],$.prototype,"found",2),u([m()],$.prototype,"ftPair",2),u([m()],$.prototype,"ftLater",2),$=u([x("remote-ua-card")],$);window.customCards=window.customCards??[];window.customCards.some(r=>r.type==="remote-ua-card")||window.customCards.push({type:"remote-ua-card",name:"Universal Remote",description:"A remote for the room you are in.",preview:!1});console.info(`%c REMOTE-UA-CARD %c ${je} `,"background:#03a9f4;color:#fff","");export{$ as RemoteUaCard};
