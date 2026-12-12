var oe=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var u=(r,e,t,i)=>{for(var s=i>1?void 0:i?de(e,t):e,n=r.length-1,a;n>=0;n--)(a=r[n])&&(s=(i?a(e,t,s):a(s))||s);return i&&s&&oe(e,t,s),s};var lt=globalThis,ct=lt.ShadowRoot&&(lt.ShadyCSS===void 0||lt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,yt=Symbol(),zt=new WeakMap,U=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==yt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(ct&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=zt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&zt.set(t,e))}return e}toString(){return this.cssText}},Nt=r=>new U(typeof r=="string"?r:r+"",void 0,yt),tt=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((i,s,n)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+r[n+1],r[0]);return new U(t,r,yt)},Ot=(r,e)=>{if(ct)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=lt.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,r.appendChild(i)}},wt=ct?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Nt(t)})(r):r;var{is:le,defineProperty:ce,getOwnPropertyDescriptor:ue,getOwnPropertyNames:pe,getOwnPropertySymbols:he,getPrototypeOf:me}=Object,ut=globalThis,Vt=ut.trustedTypes,ve=Vt?Vt.emptyScript:"",ge=ut.reactiveElementPolyfillSupport,et=(r,e)=>r,it={toAttribute(r,e){switch(e){case Boolean:r=r?ve:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},pt=(r,e)=>!le(r,e),Dt={attribute:!0,type:String,converter:it,reflect:!1,useDefault:!1,hasChanged:pt};Symbol.metadata??=Symbol("metadata"),ut.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Dt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&ce(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:n}=ue(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let l=s?.call(this);n?.call(this,a),this.requestUpdate(e,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Dt}static _$Ei(){if(this.hasOwnProperty(et("elementProperties")))return;let e=me(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(et("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(et("properties"))){let t=this.properties,i=[...pe(t),...he(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(wt(s))}else e!==void 0&&t.push(wt(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ot(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:it).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:it;this._$Em=s;let l=a.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){let a=this.constructor;if(s===!1&&(n=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??pt)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),n!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:a}=n,l=this[s];a!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[et("elementProperties")]=new Map,I[et("finalized")]=new Map,ge?.({ReactiveElement:I}),(ut.reactiveElementVersions??=[]).push("2.1.2");var At=globalThis,Bt=r=>r,ht=At.trustedTypes,Ft=ht?ht.createPolicy("lit-html",{createHTML:r=>r}):void 0,Gt="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Jt="?"+N,fe=`<${Jt}>`,K=document,nt=()=>K.createComment(""),rt=r=>r===null||typeof r!="object"&&typeof r!="function",Rt=Array.isArray,be=r=>Rt(r)||typeof r?.[Symbol.iterator]=="function",_t=`[ 	
\f\r]`,st=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,jt=/-->/g,qt=/>/g,j=RegExp(`>|${_t}(?:([^\\s"'>=/]+)(${_t}*=${_t}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Kt=/'/g,Wt=/"/g,Xt=/^(?:script|style|textarea|title)$/i,Lt=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),d=Lt(1),Ue=Lt(2),ti=Lt(3),W=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Yt=new WeakMap,q=K.createTreeWalker(K,129);function Qt(r,e){if(!Rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ft!==void 0?Ft.createHTML(e):e}var $e=(r,e)=>{let t=r.length-1,i=[],s,n=e===2?"<svg>":e===3?"<math>":"",a=st;for(let l=0;l<t;l++){let c=r[l],m,g,f=-1,k=0;for(;k<c.length&&(a.lastIndex=k,g=a.exec(c),g!==null);)k=a.lastIndex,a===st?g[1]==="!--"?a=jt:g[1]!==void 0?a=qt:g[2]!==void 0?(Xt.test(g[2])&&(s=RegExp("</"+g[2],"g")),a=j):g[3]!==void 0&&(a=j):a===j?g[0]===">"?(a=s??st,f=-1):g[1]===void 0?f=-2:(f=a.lastIndex-g[2].length,m=g[1],a=g[3]===void 0?j:g[3]==='"'?Wt:Kt):a===Wt||a===Kt?a=j:a===jt||a===qt?a=st:(a=j,s=void 0);let S=a===j&&r[l+1].startsWith("/>")?" ":"";n+=a===st?c+fe:f>=0?(i.push(m),c.slice(0,f)+Gt+c.slice(f)+N+S):c+N+(f===-2?l:S)}return[Qt(r,n+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},at=class r{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,a=0,l=e.length-1,c=this.parts,[m,g]=$e(e,t);if(this.el=r.createElement(m,i),q.currentNode=this.el.content,t===2||t===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(s=q.nextNode())!==null&&c.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let f of s.getAttributeNames())if(f.endsWith(Gt)){let k=g[a++],S=s.getAttribute(f).split(N),F=/([.?@])?(.*)/.exec(k);c.push({type:1,index:n,name:F[2],strings:S,ctor:F[1]==="."?xt:F[1]==="?"?Et:F[1]==="@"?St:Q}),s.removeAttribute(f)}else f.startsWith(N)&&(c.push({type:6,index:n}),s.removeAttribute(f));if(Xt.test(s.tagName)){let f=s.textContent.split(N),k=f.length-1;if(k>0){s.textContent=ht?ht.emptyScript:"";for(let S=0;S<k;S++)s.append(f[S],nt()),q.nextNode(),c.push({type:2,index:++n});s.append(f[k],nt())}}}else if(s.nodeType===8)if(s.data===Jt)c.push({type:2,index:n});else{let f=-1;for(;(f=s.data.indexOf(N,f+1))!==-1;)c.push({type:7,index:n}),f+=N.length-1}n++}}static createElement(e,t){let i=K.createElement("template");return i.innerHTML=e,i}};function X(r,e,t=r,i){if(e===W)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,n=rt(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(r),s._$AT(r,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=X(r,s._$AS(r,e.values),s,i)),e}var kt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??K).importNode(t,!0);q.currentNode=s;let n=q.nextNode(),a=0,l=0,c=i[0];for(;c!==void 0;){if(a===c.index){let m;c.type===2?m=new ot(n,n.nextSibling,this,e):c.type===1?m=new c.ctor(n,c.name,c.strings,this,e):c.type===6&&(m=new Tt(n,this,e)),this._$AV.push(m),c=i[++l]}a!==c?.index&&(n=q.nextNode(),a++)}return q.currentNode=K,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},ot=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=X(this,e,t),rt(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==W&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):be(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&rt(this._$AH)?this._$AA.nextSibling.data=e:this.T(K.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=at.createElement(Qt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new kt(s,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(e){let t=Yt.get(e.strings);return t===void 0&&Yt.set(e.strings,t=new at(e)),t}k(e){Rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let n of e)s===t.length?t.push(i=new r(this.O(nt()),this.O(nt()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=Bt(e).nextSibling;Bt(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,s){let n=this.strings,a=!1;if(n===void 0)e=X(this,e,t,0),a=!rt(e)||e!==this._$AH&&e!==W,a&&(this._$AH=e);else{let l=e,c,m;for(e=n[0],c=0;c<n.length-1;c++)m=X(this,l[i+c],t,c),m===W&&(m=this._$AH[c]),a||=!rt(m)||m!==this._$AH[c],m===p?e=p:e!==p&&(e+=(m??"")+n[c+1]),this._$AH[c]=m}a&&!s&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},xt=class extends Q{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},Et=class extends Q{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},St=class extends Q{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=X(this,e,t,0)??p)===W)return;let i=this._$AH,s=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==p&&(i===p||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Tt=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){X(this,e)}};var ye=At.litHtmlPolyfillSupport;ye?.(at,ot),(At.litHtmlVersions??=[]).push("3.3.3");var Zt=(r,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let n=t?.renderBefore??null;i._$litPart$=s=new ot(e.insertBefore(nt(),n),n,void 0,t??{})}return s._$AI(r),s};var Pt=globalThis,_=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Zt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};_._$litElement$=!0,_.finalized=!0,Pt.litElementHydrateSupport?.({LitElement:_});var we=Pt.litElementPolyfillSupport;we?.({LitElement:_});(Pt.litElementVersions??=[]).push("4.2.2");var x=r=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(r,e)}):customElements.define(r,e)};var _e={attribute:!0,type:String,converter:it,reflect:!1,hasChanged:pt},ke=(r=_e,e,t)=>{let{kind:i,metadata:s}=t,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),i==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(t.name,r),i==="accessor"){let{name:a}=t;return{set(l){let c=e.get.call(this);e.set.call(this,l),this.requestUpdate(a,c,r,!0,l)},init(l){return l!==void 0&&this.C(a,void 0,r,l),l}}}if(i==="setter"){let{name:a}=t;return function(l){let c=this[a];e.call(this,l),this.requestUpdate(a,c,r,!0,l)}}throw Error("Unsupported decorator location: "+i)};function b(r){return(e,t)=>typeof t=="object"?ke(r,e,t):((i,s,n)=>{let a=s.hasOwnProperty(n);return s.constructor.createProperty(n,i),a?Object.getOwnPropertyDescriptor(s,n):void 0})(r,e,t)}function h(r){return b({...r,state:!0,attribute:!1})}var vt="remote_ua",gt=class{constructor(e){this.hass=e;this.overview=()=>this.ws("overview");this.room=e=>this.ws("room",{area_id:e});this.suggestions=e=>this.ws("suggestions",{area_id:e});this.transmitters=()=>this.ws("transmitters");this.setFocus=(e,t)=>this.ws("room/focus",{area_id:e,device_id:t});this.updateUser=e=>this.ws("user/update",e);this.chooseTemplate=(e,t)=>this.ws("layout/choose",{area_id:e,template_id:t});this.saveLayout=(e,t)=>this.ws("layout/save",{area_id:e,layout:t});this.saveDefaultLayout=(e,t)=>this.ws("layout/save_default",{area_id:e,layout:t});this.saveTemplate=e=>this.ws("template/save",e);this.deleteTemplate=e=>this.ws("template/delete",{template_id:e});this.updateRoom=(e,t)=>this.ws("room/update",{area_id:e,...t});this.createDevice=(e,t)=>this.ws("device/create",{area_id:e,...t});this.guess=()=>this.ws("guess");this.setNetworkCommand=(e,t,i)=>this.ws("code/network",{device_id:e,command:t,action:i});this.updateDevice=(e,t)=>this.ws("device/update",{device_id:e,...t});this.deleteDevice=e=>this.ws("device/delete",{device_id:e});this.send=(e,t,i=!1)=>this.ws("send",{device_id:e,command:t,confirm:i});this.control=(e,t,i="press",s)=>this.ws("control",{area_id:e,target:t,action:i,...s===void 0?{}:{value:s}});this.runAction=(e,t)=>this.ws("action/run",{area_id:e,action_id:t});this.pasteCode=(e,t,i,s="auto")=>this.ws("code/paste",{device_id:e,command:t,code:i,format:s});this.storeCode=(e,t,i)=>this.ws("code/store",{device_id:e,command:t,code:i});this.clearCode=(e,t)=>this.ws("code/clear",{device_id:e,command:t});this.learnFastKey=(e,t)=>this.ws("fast_keys/learn",{device_id:e,command:t});this.firetvPin=e=>this.ws("firetv/pin",{device_id:e});this.firetvPair=(e,t)=>this.ws("firetv/pair",{device_id:e,pin:t});this.firetvUnpair=e=>this.ws("firetv/unpair",{device_id:e});this.forgetFastKeys=e=>this.ws("fast_keys/forget",{device_id:e});this.learnBroadlink=(e,t)=>this.ws("learn/broadlink",{device_id:e,command:t});this.search=(e,t)=>this.ws("library/search",{query:e,category:t});this.importLibrary=e=>this.ws("library/import",e);this.identify=(e,t,i,s)=>this.ws("identify",{area_id:e,codes:t,brand:i,category:s});this.bind=(e,t,i=!1)=>this.ws("bind",{device_id:e,set_id:t,overwrite:i});this.sendCandidate=(e,t,i="power")=>this.ws("candidate/send",{device_id:e,set_id:t,command:i});this.migratePreview=e=>this.ws("migrate/preview",e);this.migrateRun=e=>this.ws("migrate/run",e)}setHass(e){this.hass=e}ws(e,t={}){return this.hass.callWS({type:`${vt}/${e}`,...t})}capture(e,t,i){return this.hass.connection.subscribeMessage(i,{type:`${vt}/capture`,area_id:e,receivers:t})}train(e,t){return this.hass.connection.subscribeMessage(t,{type:`${vt}/train`,...e})}subscribe(e){return this.hass.connection.subscribeMessage(e,{type:`${vt}/subscribe`})}};var O=tt`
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
  .btn.light-chip.gone { opacity: 0.45; }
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
`;var xe={"room.pick":"Room","focus.label":"Arrows and menus control","access.denied":"You don't have access to the remote. An admin can add you in Settings \u2192 Devices & services \u2192 Universal Remote \u2192 Configure.","room.empty":"Nothing is set up in this room yet.","room.empty_can_edit":"Nothing is set up in this room yet. Tap the pencil to add a device.","tab.room":"Room","edit.open":"Edit","edit.done":"Done","edit.layout":"Layout","edit.devices":"Devices","edit.room":"Room setup","edit.import":"Import","layout.template":"Layout","layout.following":"Following shared layout","layout.mine":"Your own layout","layout.hide":"Hide","layout.show":"Show","layout.up":"Move up","layout.down":"Move down","layout.save":"Save my layout","layout.save_template":"Save as template","layout.shared":"Share with everyone","layout.saved":"Saved. Only your remote changed.","layout.save_default":"Set default","layout.saved_default":"Saved as this room's default. Anyone who saved their own layout keeps it.","layout.hidden":"hidden","device.add":"Add device","device.name":"Name","device.type":"Type","device.transmitter":"Sends through","device.fallback":"Fallback transmitter","device.none":"None","device.delete":"Remove device","device.codes":"Buttons","device.learned":"learned","device.missing":"missing","device.suggested":"Found in this room","found.title":"Already in Home Assistant","found.note":"Devices in a room are set up there automatically. These have no room in Home Assistant yet, so pick which to add here. Learned Broadlink buttons come with them.","found.learned":"{count} learned on {remote}","found.network":"No IR needed","found.in":"in {room}","found.add":"Add","found.added":"{name} added with {count} buttons.","found.other":"Or set one up from scratch","rooms.more":"More rooms\u2026","guess.phone":"Which Bermuda sensor is your phone?","guess.phone_none":"Not listed","device.bound_to":"Code set","codes.learn":"Learn","codes.paste":"Paste","codes.clear":"Clear","codes.guided":"Learn missing buttons","codes.library":"Find codes","codes.train":"Auto-train","codes.paste_hint":"Raw timings, Pronto hex or Broadlink base64","wizard.title":"Add a device","wizard.next":"Next","wizard.back":"Back","wizard.cancel":"Cancel","wizard.finish":"Finish","wizard.press_power":"Point your remote at {receiver} and press Power.","wizard.press_more":"Got {count}. Press one or two more buttons (volume, channel) for a surer match, or continue.","wizard.no_receiver":"This room has no receiver we can listen on, so search the library by brand instead.","wizard.brand":"Brand or model","wizard.search":"Search","wizard.looks_like":"Looks like {name}, matched {matched} of {of}.","wizard.test":"Test power","wizard.did_it_work":"Did the device react?","wizard.yes_bind":"Yes, use these codes","wizard.no_next":"No, try the next one","wizard.skip_learn":"Skip and learn buttons myself","wizard.bound":"{count} buttons set from {name}. {missing} still need learning.","wizard.heard":"Heard by the room's receiver.","wizard.not_heard":"The room's receiver did not hear it.","learn.title":"Learn {device}","learn.press":"Press {button} on your remote.","learn.broadlink_press":"The Broadlink is listening. Press {button} on your remote now.","learn.captured":"Captured {label}","learn.skip":"Skip","learn.done":"All buttons are set.","learn.retry":"Try again","train.title":"Auto-train","train.from":"Send with","train.to":"Teach","train.start":"Start","train.learned":"learned","train.not_heard":"not heard","train.failed":"failed","roles.title":"Who does what","roles.note":"Pick which device each part of the Room remote uses. Default: power and volume from the TV, arrows and menus from a streamer such as a Fire TV.","roles.auto":"Default","roles.off":"Off (hide it)","lights.title":"Lights","lights.on":"On","lights.off":"Off","lights.count":"{on} of {all} on","lights.brightness":"Brightness","lights.setup":"Room lights","lights.setup_note":"Lights in this room's Home Assistant area show on the Room remote as one switch and dimmer. Untick any you don't want in the group.","lights.show":"Show the room's lights","lights.none":"No lights are in this area in Home Assistant yet.","controls.title":"Controls","controls.setup":"Entity controls","controls.setup_note":"Add any Home Assistant entity to the Room remote. Switches, fans and lights toggle, scenes and scripts run, buttons press, and anything else shows its state.","controls.add":"Add","controls.pick":"Entity","controls.missing":"Not found","actions.title":"Room actions","actions.add":"Add action","actions.name":"Action name","actions.steps":"Steps","actions.add_command":"Press a button","actions.add_service":"Call an action","actions.add_delay":"Wait","perms.title":"Permissions in this room","perms.learn":"Learn codes","perms.edit":"Edit setup","perms.inherit":"Same as everywhere","perms.admins":"Admins only","perms.everyone":"Everyone","perms.selected":"Selected users","receivers.title":"Receivers","migrate.title":"Import the old remote","migrate.path":"Dashboard file (inside config)","migrate.state":"State helper","migrate.preview":"Preview","migrate.run":"Import into this room","migrate.learned":"{learned} of {total} buttons learned","migrate.done":"Imported. The old dashboard and helpers were not changed.","guess.unsure":"Not sure which room you're in. Pick one:","guess.guessed":"Guessed from {reasons}","reason.bermuda":"your phone's location","reason.presence":"presence sensors","reason.unifi":"your Wi-Fi access point","reason.only_occupied":"the only occupied room","me.title":"Room choice","me.hold":"When I open the remote","hold.guess_on_open":"Guess my room every time","hold.sticky":"Keep the room I picked","hold.guess_after":"Keep my pick for a while, then guess","me.minutes":"Minutes to keep my pick","me.sensor":"Phone location sensor","me.sensor_auto":"Automatic (from my person)","me.pin":"Keep this screen on {room}","me.pin_note":"For a wall tablet. Saved in this browser only.","me.now":"Now: {room} ({level})","net.from":"Controlled through {entity}","net.refresh":"Refresh buttons","net.apps":"Apps on the remote","net.set":"Set","net.command":"Command sent to {entity}","net.not_mapped":"not mapped","firetv.title":"Fast control","firetv.off":"Connect to the Fire TV the way Amazon's Fire TV phone app does, so keys and apps respond straight away. No remote needed: the TV shows a PIN.","firetv.on":"On. Keys and apps go through the Fire TV app connection; anything it can't do uses ADB.","firetv.refused":"The Fire TV stopped accepting this connection (it may have been reset). Pair again to turn fast control back on.","firetv.show_pin":"Show PIN on the TV","firetv.pin":"PIN shown on the TV","firetv.pair":"Pair","firetv.unpair":"Turn off","firetv.banner":"{name} can respond much faster. Pair it once with a PIN shown on the TV (no Fire TV remote needed).","firetv.paired":"Paired. Keys now go straight to the Fire TV.","fast.or":"Have the Fire TV's own remote? You can also teach its buttons instead.","fast.title":"Fast keys","fast.none":"Keys go through Android's input command, which takes a moment on a Fire TV. Teach this remote the TV's own remote buttons to send them instantly.","fast.some":"Fast: {keys}. Other keys use Android's input command.","fast.learn":"Learn from the TV's remote","fast.forget":"Forget fast keys","fast.press":"Press {key} on the TV's own remote now","fast.wait":"Listening for {seconds} seconds\u2026","fast.got":"Got it","fast.missed":"Didn't see a press","fast.skip":"Skip","fast.stop":"Stop","fast.done":"{count} fast keys learned.","net.added":"{count} buttons set up from {name}. Nothing to learn.","wizard.no_transmitter_needed":"Controlled over the network, no IR transmitter needed.","heard.banner":"New remote heard in {room} ({protocol}). Set it up?","heard.setup":"Set up","heard.dismiss":"Not now","error.generic":"Something went wrong: {msg}","error.not_allowed":"You don't have permission for that.",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete"};function o(r,e={}){let t=xe[r]??r;for(let[i,s]of Object.entries(e))t=t.replaceAll(`{${i}}`,String(s));return t}var Ut={power:"Power",input:"Input",home:"Home",menu:"Menu",up:"Up",down:"Down",left:"Left",right:"Right",ok:"OK",back:"Back",exit:"Exit",info:"Info",guide:"Guide",settings:"Settings",volume_up:"Vol +",volume_down:"Vol \u2212",mute:"Mute",channel_up:"Ch +",channel_down:"Ch \u2212",play_pause:"Play/Pause",stop:"Stop",rewind:"Rewind",fast_forward:"Forward",record:"Record",sound_mode:"Sound mode",bass_up:"Bass +",bass_down:"Bass \u2212",speed_up:"Faster",speed_down:"Slower",previous:"Previous",next:"Next",power_on:"On",power_off:"Off",oscillate:"Oscillate",timer:"Timer",mode:"Mode",light:"Light",focus_in:"Focus +",focus_out:"Focus \u2212",keystone_up:"Keystone +",keystone_down:"Keystone \u2212",blank:"Blank"},Ct={on:"On",off:"Off",open:"Open",closed:"Closed",opening:"Opening",closing:"Closing",locked:"Locked",unlocked:"Unlocked",unavailable:"Unavailable",unknown:"",playing:"Playing",paused:"Paused",idle:"Idle",standby:"Standby",heat:"Heat",cool:"Cool",heat_cool:"Heat/Cool"};function te(r,e,t={}){if(["scene","button","input_button"].includes(r))return e==="unavailable"?Ct.unavailable:"";if(r==="script")return e==="on"?"Running":"";if(e in Ct)return Ct[e];let i=t.unit_of_measurement;return i?`${e} ${String(i)}`:e.replace(/_/g," ").replace(/^\w/,s=>s.toUpperCase())}function E(r){if(Ut[r])return Ut[r];let e=/^num_(\d)$/.exec(r);return e?e[1]:r.replace(/_/g," ").replace(/^\w/,t=>t.toUpperCase())}var Ee={power:"Power",input:"Input",navigation:"Navigation",volume:"Volume",channels:"Channels",playback:"Playback",menu:"Menu",numbers:"Numbers",apps:"Apps",more:"More",actions:"Actions"},Y=r=>Ee[r]??r,Se={tv:"TV",soundbar:"Soundbar",av_receiver:"AV receiver",streamer:"Streamer",projector:"Projector",fan:"Fan",generic:"Other"},V=r=>Se[r]??r;var Te=new Set(["volume_up","volume_down","up","down","left","right","channel_up","channel_down","rewind","fast_forward","bass_up","bass_down","speed_up","speed_down","focus_in","focus_out","keystone_up","keystone_down"]);function ee(r){return!r.action_id&&!!r.command&&Te.has(r.command)}var ft=class{constructor(e,t){this.host=e;this.cb=t;this.lastScroll=-1/0;this.watched=[];this.onScroll=()=>{this.lastScroll=performance.now(),this.end()}}attach(){let e=new Set(this.watched),t=[window,document];for(let i=this.host;i;i=i.parentNode??(i instanceof ShadowRoot?i.host:null))i instanceof Element&&t.push(i);for(let i of t)e.has(i)||(i.addEventListener("scroll",this.onScroll,{passive:!0,capture:!0}),this.watched.push(i))}detach(){for(let e of this.watched)e.removeEventListener("scroll",this.onScroll,{capture:!0});this.watched=[],this.end()}down(e,t){if(t.button!==0)return;this.end();let i=t.currentTarget;if(t.pointerType==="mouse"){let a=i.getBoundingClientRect();this.current={button:e,el:i,pointerId:t.pointerId,x:t.clientX,y:t.clientY,left:a.left,top:a.top,fired:!0},this.cb.fire(e,i,ee(e),!1);return}if(this.attach(),performance.now()-this.lastScroll<350)return;let s=i.getBoundingClientRect(),n={button:e,el:i,pointerId:t.pointerId,x:t.clientX,y:t.clientY,left:s.left,top:s.top,fired:!1};this.current=n,ee(e)&&(n.holdTimer=window.setTimeout(()=>{if(this.current===n){if(this.shifted(n))return this.end();n.fired=!0,this.cb.fire(e,i,!0,!0)}},1e3))}move(e){let t=this.current;!t||t.pointerId!==e.pointerId||e.pointerType==="mouse"||Math.hypot(e.clientX-t.x,e.clientY-t.y)>8&&this.end()}up(e){let t=this.current;!t||t.pointerId!==e.pointerId||(!t.fired&&e.pointerType!=="mouse"&&!this.shifted(t)&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<=8&&this.cb.fire(t.button,t.el,!1,!0),this.end())}cancel(e){this.current?.pointerId===e.pointerId&&this.end()}end(){let e=this.current;this.current=void 0,e&&(window.clearTimeout(e.holdTimer),e.fired&&this.cb.stop(e.el))}shifted(e){let t=e.el.getBoundingClientRect();return Math.hypot(t.left-e.left,t.top-e.top)>8/2}};function v(r){return d`<ha-icon .icon=${r}></ha-icon>`}function Ae(r){return r.target?`e:${r.target}`:r.action_id?`a:${r.action_id}`:`${r.device_id}:${r.command}`}function R(r,e,t="",i){let s=!r.action_id&&!r.target&&!r.available,n=["btn",t,r.wide?"wide":"",s?e.learnMode?"learnable":"missing":"",r.command==="power"?"power":"",e.flash===Ae(r)?"flash":""].join(" "),a=r.label||(r.command?E(r.command):""),l=r.command&&/^num_\d$/.test(r.command);return d`<button
    class=${n}
    title=${a}
    aria-label=${a}
    aria-disabled=${s&&!e.learnMode?"true":"false"}
    @pointerdown=${c=>e.down(r,c)}
    @pointermove=${c=>e.move(c)}
    @pointerup=${c=>e.up(c)}
    @pointerleave=${c=>e.cancel(c)}
    @pointercancel=${c=>e.cancel(c)}
    @click=${c=>{c.detail===0&&e.activate(r)}}
    @contextmenu=${c=>c.preventDefault()}
  >
    ${i??(l?d`<span class="num">${a}</span>`:d`${v(r.icon)}<span>${a}</span>`)}
  </button>`}function J(r,e){return r.find(t=>t.command===e)}function Re(r,e){let t=(s,n="")=>{let a=J(r.buttons,s);return a?R(a,e,n,v(a.icon)):d`<span></span>`},i=r.buttons.filter(s=>!["up","down","left","right","ok"].includes(s.command??""));return d`<div class="dpad">
      <span></span>${t("up")}<span></span>
      ${t("left")}${t("ok","ok")}${t("right")}
      <span></span>${t("down")}<span></span>
    </div>
    ${i.length?d`<div class="dpad-extra">${i.map(s=>R(s,e))}</div>`:p}`}function dt(r,e,t,i,s){let n=J(r.buttons,t),a=J(r.buttons,i);return!n&&!a?p:d`<div class="rocker">
    ${n?R(n,e,"",v(n.icon)):p}
    <div class="label">${s}</div>
    ${a?R(a,e,"",v(a.icon)):p}
  </div>`}var Z={volume:["volume_up","volume_down","VOL"],channels:["channel_up","channel_down","CH"]};function It(r){let[e,t]=Z[r.role??""]??["",""];return r.buttons.filter(i=>i.command!==e&&i.command!==t)}function Le(r,e){let[t,i,s]=Z[r.role],n=It(r);return d`<div class="rockers ${n.length?"with-side":""}">
    ${dt(r,e,t,i,s)}
    ${n.length?d`<div class="grid side">${n.map(a=>R(a,e))}</div>`:p}
  </div>`}function Pe(r,e,t){let i=[...It(r),...It(e)];return d`<div class="section" data-section=${r.id}>
    <div class="rockers pair ${i.length?"":"bare"}">
      ${dt(r,t,...Z.volume)}
      ${i.length?d`<div class="grid ${i.length===1?"one":"two"}">${i.map(s=>R(s,t))}</div>`:p}
      ${dt(e,t,...Z.channels)}
    </div>
  </div>`}var Ce=new Set(["power","input","actions"]);function bt(r){return r.kind==="device"?`device:${r.id.split(":")[0]}`:"room"}function Ie(r){return r.kind==="actions"?"actions":r.role??""}function Mt(r,e){let t=[],i=[],s="",n=()=>{i.length&&t.push(d`<div class="section" data-section="quick"><div class="grid">${i.map(l=>R(l,e))}</div></div>`),i=[]},a=new Set;for(let l of r){if(a.has(l.id))continue;let c=Ie(l);if(Ce.has(c)){s!==bt(l)&&n(),s=bt(l),i.push(...l.buttons);continue}if(n(),c==="volume"){let m=r.find(g=>g.role==="channels"&&bt(g)===bt(l)&&!a.has(g.id));if(m&&dt(l,e,...Z.volume)!==p&&dt(m,e,...Z.channels)!==p){a.add(m.id),t.push(Pe(l,m,e));continue}}t.push(De(l,e))}return n(),t}function Me(r,e){return d`<div class="grid">
    ${["num_1","num_2","num_3","num_4","num_5","num_6","num_7","num_8","num_9","","num_0",""].map(i=>{let s=i?J(r.buttons,i):void 0;return s?R(s,e):d`<span></span>`})}
  </div>`}var He=new Set(["on","open","opening","unlocked","playing","heat","cool","heat_cool","auto","dry","fan_only"]);function ze(r){let e=r?.brightness;return typeof e=="number"?Math.max(1,Math.round(e/2.55)):null}var G=new WeakMap;function se(r,e){let t=r.querySelector(".track").getBoundingClientRect();return Math.min(100,Math.max(1,Math.round((e-t.left)/t.width*100)))}function $t(r,e){r.style.setProperty("--level",`${e??0}%`),r.querySelector(".pct").textContent=e===null?"\u2013":`${e}%`,r.setAttribute("aria-valuenow",String(e??0))}function Ne(r,e,t,i){let s=(n,a)=>{$t(n,a),t.dim?.(r,a)};return d`<div class="dimmer" role="slider" tabindex="0" aria-label=${i} aria-valuemin="1" aria-valuemax="100"
    aria-valuenow=${e??0} title=${i} style="--level:${e??0}%"
    @pointerdown=${n=>{let a=n.currentTarget,l={id:n.pointerId,x:n.clientX,y:n.clientY,from:e??0,value:e??0,active:n.pointerType==="mouse"};G.set(a,l),l.active&&(a.setPointerCapture?.(n.pointerId),l.value=se(a,n.clientX),$t(a,l.value))}}
    @pointermove=${n=>{let a=n.currentTarget,l=G.get(a);if(!(!l||l.id!==n.pointerId)){if(!l.active){let c=Math.abs(n.clientX-l.x),m=Math.abs(n.clientY-l.y);if(m>8&&m>=c){G.delete(a);return}if(c<=8||c<=m)return;l.active=!0,a.setPointerCapture?.(n.pointerId)}l.value=se(a,n.clientX),$t(a,l.value)}}}
    @pointerup=${n=>{let a=n.currentTarget,l=G.get(a);G.delete(a),l?.active&&l.id===n.pointerId&&s(a,l.value)}}
    @pointercancel=${n=>{let a=n.currentTarget,l=G.get(a);G.delete(a),l&&$t(a,e)}}
    @keydown=${n=>{let a={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10}[n.key];a&&(n.preventDefault(),s(n.currentTarget,Math.min(100,Math.max(1,(e??0)+a))))}}>
    ${v("mdi:brightness-6")}
    <div class="track"><div class="fill"></div><div class="thumb"></div></div>
    <span class="pct">${e===null?"\u2013":`${e}%`}</span>
  </div>`}function Oe(r,e){let t=r.entity_ids??[],i=t.map(m=>e.states?.[m]),s=i.filter(m=>m?.state==="on"),n=s.map(m=>ze(m?.attributes)).filter(m=>m!==null),a=n.length?Math.round(n.reduce((m,g)=>m+g,0)/n.length):null,l={target:"lights",icon:s.length?"mdi:lightbulb-group":"mdi:lightbulb-group-off-outline",label:o("lights.title")},c=t.length===1?s.length?o("lights.on"):o("lights.off"):o("lights.count",{on:s.length,all:t.length});return d`<div class="section lights" data-section=${r.id}>
    <div class="lights-row">
      ${R(l,e,`lights-btn ${s.length?"on":""}`,d`${v(l.icon)}<span>${o("lights.title")}</span><span class="state">${c}</span>`)}
      ${Ne("lights",a,e,o("lights.brightness"))}
    </div>
    ${t.length>1?d`<div class="light-list">${t.map((m,g)=>{let f=i[g],k=String(f?.attributes?.friendly_name??m),S=f?.state==="on",F={target:m,icon:S?"mdi:lightbulb-on":"mdi:lightbulb-outline",label:k};return R(F,e,`light-chip ${S?"on":""} ${f&&f.state!=="unavailable"?"":"gone"}`,d`${v(F.icon)}<span>${k}</span>`)})}</div>`:p}
  </div>`}function Ve(r,e){let t=r.controls??[];return d`<div class="section" data-section=${r.id}>
    <div class="section-title">${r.title||o("controls.title")}</div>
    <div class="grid">
      ${t.map(i=>{let s=e.states?.[i.entity_id],n=s?te(i.domain,s.state,s.attributes):o("controls.missing"),a=String(s?.attributes?.friendly_name??i.name),l={target:i.entity_id,icon:String(s?.attributes?.icon??i.icon),label:a,available:i.actionable},c=s&&He.has(s.state);return R(l,e,`control ${c?"on":""} ${i.actionable?"":"readonly"}`,d`${v(l.icon)}<span>${a}</span>${n?d`<span class="state">${n}</span>`:p}`)})}
    </div>
  </div>`}function De(r,e,t=!0){if(r.kind==="lights")return Oe(r,e);if(r.kind==="entities")return Ve(r,e);let i=r.kind==="actions"?"actions":r.role,s=r.title||(i?Y(i):""),n;return i==="navigation"&&J(r.buttons,"up")?n=Re(r,e):i==="volume"&&(J(r.buttons,"volume_up")||J(r.buttons,"volume_down"))||i==="channels"?n=Le(r,e):i==="numbers"?n=Me(r,e):n=d`<div class="grid">${r.buttons.map(a=>R(a,e))}</div>`,d`<div class="section" data-section=${r.id}>
    ${t&&s&&i!=="power"?d`<div class="section-title">${s}</div>`:p}
    ${n}
  </div>`}function P(r,e,t={}){r.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}function ne(r){let e=r;return e?.code==="unauthorized"?o("error.not_allowed"):o("error.generic",{msg:e?.message??String(r)})}var C=class extends _{constructor(){super(...arguments);this.transmitters=[];this.error=""}static{this.styles=O}close(t=!1){P(this,"ua-dialog-closed",{changed:t})}receivers(){return this.room.setup?.receivers??[]}frame(t,i){return d`<div class="scrim" @click=${s=>s.target===s.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-label=${t}>
        <h2>${t}</h2>
        ${this.error?d`<div class="banner error">${this.error}</div>`:p}
        ${i}
      </div>
    </div>`}async guard(t){this.error="";try{await t()}catch(i){this.error=ne(i)}}};u([b({attribute:!1})],C.prototype,"api",2),u([b({attribute:!1})],C.prototype,"room",2),u([b({attribute:!1})],C.prototype,"transmitters",2),u([h()],C.prototype,"error",2);var y=class extends C{constructor(){super(...arguments);this.suggestions=[];this.step="basics";this.name="";this.type="tv";this.transmitter="";this.entityId=null;this.deviceId="";this.captured=[];this.candidates=[];this.matchIndex=0;this.tested=null;this.query="";this.busy=!1;this.result="";this.network=!1;this.broadlinkDevice=null}connectedCallback(){super.connectedCallback();let t=this.emitters();this.transmitter=this.room.setup?.transmitters[0]??t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}emitters(){return this.transmitters.filter(t=>t.role==="emitter")}async createDevice(){await this.guard(async()=>{let t=this.name||V(this.type);if(this.entityId){let n=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:"network",entity_id:this.entityId});this.deviceId=n.device_id,this.result=o("net.added",{count:n.commands,name:t}),this.network=!0,this.step="done",P(this,"ua-changed");return}if(this.broadlinkDevice){let n=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:"broadlink",transmitter:this.transmitter,broadlink_device:this.broadlinkDevice,import_learned:!0});this.deviceId=n.device_id,this.result=o("found.added",{name:t,count:n.commands}),this.step="done",P(this,"ua-changed");return}let i=this.transmitter.startsWith("infrared.")?"infrared":"broadlink",s=await this.api.createDevice(this.room.area_id,{name:t,device_type:this.type,backend:i,transmitter:this.transmitter||null});this.deviceId=s.device_id,this.step="identify",P(this,"ua-changed"),await this.listen()})}async listen(){let t=this.receivers();t.length&&(this.unsub=await this.api.capture(this.room.area_id,t,i=>{let s=this.captured[this.captured.length-1];s&&JSON.stringify(s.identity)===JSON.stringify(i.code.identity)&&i.code.identity||(this.captured=[...this.captured,i.code])}))}async identify(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.identify(this.room.area_id,this.captured,this.query||null,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async search(){this.busy=!0,await this.guard(async()=>{this.candidates=await this.api.search(this.query,this.type),this.matchIndex=0,this.tested=null,this.step="results"}),this.busy=!1}async test(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{this.tested=await this.api.sendCandidate(this.deviceId,t.id,"power")})}async bind(){let t=this.candidates[this.matchIndex];await this.guard(async()=>{let i=await this.api.bind(this.deviceId,t.id);this.result=o("wizard.bound",{count:i.bound.length,name:t.name,missing:i.missing.length}),this.step="done",P(this,"ua-changed")})}renderBasics(){return d`
      ${this.suggestions.length?d`<div class="note">${o("found.title")}</div>
            <div class="actions-row">
              ${this.suggestions.map(t=>{let i=t.kind==="broadlink"?this.broadlinkDevice===t.broadlink_device&&this.transmitter===t.remote_entity:this.entityId===t.entity_id;return d`<button class="chip ${i?"on":""}"
                  @click=${()=>{if(i){this.entityId=null,this.broadlinkDevice=null;return}this.name=t.name,this.type=t.type,t.kind==="broadlink"?(this.entityId=null,this.broadlinkDevice=t.broadlink_device??null,this.transmitter=t.remote_entity??this.transmitter):(this.broadlinkDevice=null,this.entityId=t.entity_id)}}>${t.name}${t.here||!t.area_name?"":` (${t.area_name})`}</button>`})}
            </div>`:p}
      <label class="field">${o("device.name")}
        <input .value=${this.name} placeholder=${V(this.type)} @input=${t=>this.name=t.target.value} />
      </label>
      <label class="field">${o("device.type")}
        <select @change=${t=>this.type=t.target.value}>
          ${["tv","soundbar","av_receiver","streamer","projector","fan","generic"].map(t=>d`<option value=${t} ?selected=${t===this.type}>${V(t)}</option>`)}
        </select>
      </label>
      ${this.entityId?d`<div class="note">${v("mdi:lan")} ${o("wizard.no_transmitter_needed")}</div>`:d`<label class="field">${o("device.transmitter")}
            <select @change=${t=>this.transmitter=t.target.value}>
              ${this.emitters().map(t=>d`<option value=${t.entity_id} ?selected=${t.entity_id===this.transmitter}>
                  ${t.name}${t.area_name?` (${t.area_name})`:""}</option>`)}
            </select>
          </label>`}
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("wizard.cancel")}</button>
        <button class="action primary" ?disabled=${!this.transmitter&&!this.entityId} @click=${this.createDevice}>${o("wizard.next")}</button>
      </div>`}renderIdentify(){let t=this.receivers(),i=this.transmitters.find(s=>s.entity_id===t[0])?.name??t[0];return d`
      ${t.length?d`<div class="big-prompt">
            <div class="pulse">${v("mdi:remote")}</div>
            ${this.captured.length?o("wizard.press_more",{count:this.captured.length}):o("wizard.press_power",{receiver:i})}
          </div>
          ${this.captured.map(s=>d`<div class="row"><span class="pill ok">${s.label??"raw"}</span></div>`)}`:d`<div class="note">${o("wizard.no_receiver")}</div>`}
      <label class="field">${o("wizard.brand")}
        <input .value=${this.query} @input=${s=>this.query=s.target.value} />
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("wizard.skip_learn")}</button>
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
      ${this.candidates.length>1?d`<div class="note">${this.matchIndex+1} / ${this.candidates.length}</div>`:p}`:d`<div class="note">No matching code sets.</div>
        <div class="actions-row">
          <button class="action" @click=${()=>this.step="identify"}>${o("wizard.back")}</button>
          <button class="action primary" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>
        </div>`}render(){let t=this.step==="basics"?this.renderBasics():this.step==="identify"?this.renderIdentify():this.step==="results"?this.renderResults():d`<div class="big-prompt">${this.result}</div>
          <div class="actions-row">
            ${this.network?d`<button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button>`:d`<button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
                <button class="action primary" @click=${()=>P(this,"ua-open-learn",{deviceId:this.deviceId})}>${o("codes.guided")}</button>`}
          </div>`;return this.frame(o("wizard.title"),t)}};u([b({attribute:!1})],y.prototype,"suggestions",2),u([h()],y.prototype,"step",2),u([h()],y.prototype,"name",2),u([h()],y.prototype,"type",2),u([h()],y.prototype,"transmitter",2),u([h()],y.prototype,"entityId",2),u([h()],y.prototype,"deviceId",2),u([h()],y.prototype,"captured",2),u([h()],y.prototype,"candidates",2),u([h()],y.prototype,"matchIndex",2),u([h()],y.prototype,"tested",2),u([h()],y.prototype,"query",2),u([h()],y.prototype,"busy",2),u([h()],y.prototype,"result",2),u([h()],y.prototype,"network",2),u([h()],y.prototype,"broadlinkDevice",2),y=u([x("ua-add-device")],y);var M=class extends C{constructor(){super(...arguments);this.commands=[];this.index=0;this.status="waiting";this.lastLabel="";this.learning=!1}connectedCallback(){super.connectedCallback(),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}get usesBroadlink(){return(this.device.transmitter??"").startsWith("remote.")&&!this.receivers().length}get current(){return this.commands[this.index]}async start(){if(this.usesBroadlink){this.learnBroadlink();return}await this.guard(async()=>{this.unsub=await this.api.capture(this.room.area_id,this.receivers(),t=>{this.onCode(t.code)})})}async onCode(t){let i=this.current;!i||this.status==="captured"||await this.guard(async()=>{await this.api.storeCode(this.device.id,i,t),this.lastLabel=t.label??"raw code",this.status="captured",P(this,"ua-changed"),setTimeout(()=>this.advance(),700)})}async learnBroadlink(){let t=this.current;if(!(!t||this.learning)){this.learning=!0,this.status="waiting";try{await this.api.learnBroadlink(this.device.id,t),this.status="captured",this.lastLabel="Broadlink",P(this,"ua-changed"),this.learning=!1,setTimeout(()=>this.advance(),700)}catch(i){this.learning=!1,this.status="failed",this.error=ne(i)}}}advance(){this.index++,this.status="waiting",this.error="",this.usesBroadlink&&this.current&&this.learnBroadlink()}render(){let t=this.current,i=this.commands.length?Math.round(this.index/this.commands.length*100):100,s=t?d`<div class="progress"><div style="width:${i}%"></div></div>
          <div class="big-prompt">
            <div class="pulse">${v("mdi:remote")}</div>
            ${this.status==="captured"?o("learn.captured",{label:this.lastLabel}):this.usesBroadlink?o("learn.broadlink_press",{button:E(t)}):o("learn.press",{button:E(t)})}
          </div>
          <div class="note" style="text-align:center">${this.index+1} / ${this.commands.length}</div>
          <div class="actions-row">
            <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
            ${this.status==="failed"?d`<button class="action primary" @click=${()=>{this.learnBroadlink()}}>${o("learn.retry")}</button>`:p}
            <button class="action" @click=${()=>this.advance()}>${o("learn.skip")}</button>
          </div>`:d`<div class="big-prompt">${o("learn.done")}</div>
          <div class="actions-row"><button class="action primary" @click=${()=>this.close(!0)}>${o("close")}</button></div>`;return this.frame(o("learn.title",{device:this.device.name}),s)}};u([b({attribute:!1})],M.prototype,"device",2),u([b({attribute:!1})],M.prototype,"commands",2),u([h()],M.prototype,"index",2),u([h()],M.prototype,"status",2),u([h()],M.prototype,"lastLabel",2),M=u([x("ua-learn")],M);var D=class extends C{constructor(){super(...arguments);this.command="";this.text="";this.name=""}render(){let t=!this.command;return this.frame(`${o("codes.paste")} \xB7 ${this.command?E(this.command):this.device.name}`,d`
      ${t?d`<label class="field">Button name<input .value=${this.name} @input=${i=>this.name=i.target.value} /></label>`:p}
      <label class="field">${o("codes.paste_hint")}
        <textarea .value=${this.text} @input=${i=>this.text=i.target.value}></textarea>
      </label>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close()}>${o("cancel")}</button>
        <button class="action primary" ?disabled=${!this.text||t&&!this.name} @click=${()=>this.guard(async()=>{let i=this.command||this.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_");await this.api.pasteCode(this.device.id,i,this.text),this.close(!0)})}>${o("save")}</button>
      </div>`)}};u([b({attribute:!1})],D.prototype,"device",2),u([b()],D.prototype,"command",2),u([h()],D.prototype,"text",2),u([h()],D.prototype,"name",2),D=u([x("ua-paste")],D);var H=class extends C{constructor(){super(...arguments);this.query="";this.results=[];this.busy=!1;this.importText=""}render(){return this.frame(`${o("codes.library")} \xB7 ${this.device.name}`,d`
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
      <div class="actions-row"><button class="action" @click=${()=>this.close()}>${o("close")}</button></div>`)}async search(){this.busy=!0,await this.guard(async()=>{this.results=await this.api.search(this.query,this.device.type)}),this.busy=!1}};u([b({attribute:!1})],H.prototype,"device",2),u([h()],H.prototype,"query",2),u([h()],H.prototype,"results",2),u([h()],H.prototype,"busy",2),u([h()],H.prototype,"importText",2),H=u([x("ua-library")],H);var z=class extends C{constructor(){super(...arguments);this.source="";this.target="";this.steps=[];this.running=!1}connectedCallback(){super.connectedCallback(),this.source=this.device.transmitter??"";let t=this.transmitters.filter(i=>i.role==="receiver");this.target=t[0]?.entity_id??""}disconnectedCallback(){super.disconnectedCallback(),this.unsub?.()}async start(){let t=Object.keys(this.device.commands);this.steps=t.map(i=>({command:i,status:"waiting"})),this.running=!0,await this.guard(async()=>{this.unsub=await this.api.train({device_id:this.device.id,commands:t,source:this.source,target:this.target},i=>{i.type==="step"?this.steps=this.steps.map((s,n)=>n===i.index?{...s,status:String(i.status)}:s):i.type==="done"&&(this.running=!1,P(this,"ua-changed"))})})}render(){let t=(i,s,n)=>d`<select
      @change=${a=>n(a.target.value)}>
      ${this.transmitters.filter(i).map(a=>d`<option value=${a.entity_id} ?selected=${a.entity_id===s}>${a.name}</option>`)}
    </select>`;return this.frame(`${o("train.title")} \xB7 ${this.device.name}`,d`
      <div class="note">Both devices must be in range of each other. Anything not heard is reported, never marked learned.</div>
      <label class="field">${o("train.from")}${t(i=>i.role==="emitter",this.source,i=>this.source=i)}</label>
      <label class="field">${o("train.to")}${t(i=>i.role==="receiver"||i.kind==="broadlink",this.target,i=>this.target=i)}</label>
      <div class="list">
        ${this.steps.map(i=>d`<div class="row"><div class="grow">${E(i.command)}</div>
          <span class="pill ${i.status==="learned"?"ok":i.status==="waiting"||i.status==="running"?"":"warn"}">${o(`train.${i.status}`)===`train.${i.status}`?i.status:o(`train.${i.status}`)}</span></div>`)}
      </div>
      <div class="actions-row">
        <button class="action" @click=${()=>this.close(!0)}>${o("close")}</button>
        <button class="action primary" ?disabled=${this.running||!this.source||!this.target} @click=${this.start}>${o("train.start")}</button>
      </div>`)}};u([b({attribute:!1})],z.prototype,"device",2),u([h()],z.prototype,"source",2),u([h()],z.prototype,"target",2),u([h()],z.prototype,"steps",2),u([h()],z.prototype,"running",2),z=u([x("ua-train")],z);function w(r,e,t={}){r.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}var Be=["power","input","navigation","volume","channels","playback","menu","numbers","apps"],T=class extends _{constructor(){super(...arguments);this.transmitters=[];this.deviceCommands={};this.open=null;this.editing=null;this.pairing=null;this.fast=null}allCommands(t){let s=[...this.deviceCommands[t.type]??[]];for(let n of[...t.extra_commands,...Object.keys(t.commands)])s.includes(n)||s.push(n);return[...s.filter(n=>!n.startsWith("app_")),...s.filter(n=>n.startsWith("app_"))]}sourceLabel(t){return{broadlink_named:"Broadlink",migrated:"imported",library:"library",captured:"captured",pasted:"pasted",trained:"trained",network:"network"}[t]??t}entryDetail(t){let i=t.action;return i?i.kind==="remote"||i.kind==="adb"?i.command??"":i.kind==="service"?`${i.service}${i.data?.source?` \xB7 ${i.data.source}`:""}`:i.kind==="remote_on"?"remote.turn_on":i.kind==="remote_off"?"remote.turn_off":i.kind:t.label??""}async saveNetwork(t){let i=this.editing;if(!i)return;let s=i.value.trim(),n=t.remote_entity&&!s.startsWith("media_player.")?{kind:"remote",command:s}:{kind:"service",service:s};await this.api.setNetworkCommand(t.id,i.command,n),this.editing=null,w(this,"ua-changed")}renderNetwork(t,i){let s=this.room.permissions,n=t.remote_entity??t.media_entity??t.entity_id??"",a=new Set(t.apps??[]);return d`
      ${s.edit?d`<div class="actions-row">
            <button class="action" @click=${()=>this.updateDevice(t,{refresh:!0})}>${v("mdi:refresh")} ${o("net.refresh")}</button>
          </div>
          ${t.app_sources?.length?d`<div class="note">${o("net.apps")}</div>
              <div class="actions-row" data-apps>
                ${t.app_sources.map(l=>d`<button class="chip ${a.has(l)?"on":""}" @click=${()=>{let c=t.app_sources.filter(m=>m===l?!a.has(l):a.has(m));this.updateDevice(t,{apps:c})}}>${t.app_icons?.[l]?v(t.app_icons[l]):p}${t.app_names?.[l]??l}</button>`)}
              </div>`:p}`:p}
      ${t.firetv?.available?this.renderFireTv(t):p}
      ${t.fast_commands?.length&&!t.firetv?.paired?this.renderFastKeys(t):p}
      <div>
        ${i.map(l=>{let c=t.commands[l],m=this.editing?.device===t.id&&this.editing.command===l;return d`<div class="row" data-command=${l}>
            <div class="grow">${c?.label??E(l)}<div class="sub">${c?`${this.sourceLabel(c.source)}${c.custom?" (set by hand)":""} \xB7 ${this.entryDetail(c)}`:o("net.not_mapped")}</div></div>
            ${s.learn&&!m?d`<button class="action" @click=${()=>this.editing={device:t.id,command:l,value:c?.action?.command??c?.action?.service??""}}>${o("net.set")}</button>
                ${c?d`<button class="action danger" @click=${()=>this.clear(t,l)}>${o("codes.clear")}</button>`:p}`:p}
          </div>
          ${m?d`<div class="row">
                <label class="field grow" style="margin:0">${o("net.command",{entity:n})}
                  <input .value=${this.editing.value} placeholder=${t.remote_entity?"input keyevent 3":"media_player.toggle"}
                    @input=${g=>this.editing={...this.editing,value:g.target.value}} /></label>
                <button class="action" @click=${()=>this.editing=null}>${o("cancel")}</button>
                <button class="action primary" ?disabled=${!this.editing.value.trim()} @click=${()=>this.saveNetwork(t)}>${o("save")}</button>
              </div>`:p}`})}
      </div>
      ${s.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(t)}>${o("device.delete")}</button></div>`:p}`}renderFireTv(t){let i=t.firetv,s=this.pairing?.device===t.id?this.pairing:null,n=this.room.permissions.learn,a=async()=>{try{await this.api.firetvPair(t.id,s.pin),this.pairing={...s,shown:!1,message:o("firetv.paired")},w(this,"ua-changed")}catch(l){this.pairing={...s,message:l.message}}};return d`<div class="fast-keys" data-firetv>
      <div class="note"><b>${o("firetv.title")}</b> · ${i.paired&&!i.refused?o("firetv.on"):i.refused?o("firetv.refused"):o("firetv.off")}</div>
      ${s?.shown?d`<div class="actions-row">
            <label class="field" style="margin:0">${o("firetv.pin")}
              <input inputmode="numeric" autocomplete="one-time-code" .value=${s.pin}
                @input=${l=>this.pairing={...s,pin:l.target.value}}
                @keydown=${l=>{l.key==="Enter"&&s.pin.trim()&&a()}} /></label>
            <button class="action primary" ?disabled=${!s.pin.trim()} @click=${a}>${o("firetv.pair")}</button>
            <button class="action" @click=${()=>this.pairing=null}>${o("cancel")}</button>
          </div>`:n?d`<div class="actions-row">
              ${!i.paired||i.refused?d`<button class="action primary" @click=${async()=>{try{await this.api.firetvPin(t.id),this.pairing={device:t.id,pin:"",shown:!0}}catch(l){this.pairing={device:t.id,pin:"",shown:!1,message:l.message}}}}>${v("mdi:television-play")} ${o("firetv.show_pin")}</button>`:d`<button class="action" @click=${async()=>{await this.api.firetvUnpair(t.id),this.pairing=null,w(this,"ua-changed")}}>${o("firetv.unpair")}</button>`}
            </div>`:p}
      ${s?.message?d`<div class="note">${s.message}</div>`:p}
    </div>`}renderFastKeys(t){let i=t.fast_keys??[],s=this.fast?.device===t.id?this.fast:null,n=t.fast_commands,a=s&&s.index<n.length&&!s.stopped?n[s.index]:null;return d`<div class="fast-keys" data-fast-keys>
      <div class="note"><b>${o("fast.title")}</b> · ${i.length?o("fast.some",{keys:i.map(l=>E(l)).join(", ")}):t.firetv?.available?o("fast.or"):o("fast.none")}</div>
      ${s?d`<div class="actions-row fast-progress">
            ${n.map((l,c)=>d`<span class="chip ${s.results[l]===!0?"on":s.results[l]===!1?"missed":c===s.index&&a?"current":""}"
              title=${s.results[l]===!0?o("fast.got"):s.results[l]===!1?o("fast.missed"):""}>${E(l)}</span>`)}
          </div>
          ${a?d`<div class="fast-prompt">${v("mdi:remote")}<div><b>${o("fast.press",{key:E(a)})}</b>
                <div class="sub">${o("fast.wait",{seconds:6})}</div></div></div>
                <div class="actions-row"><button class="action" @click=${()=>this.fast={...s,stopped:!0}}>${o("fast.stop")}</button></div>`:d`<div class="note">${s.error??o("fast.done",{count:Object.values(s.results).filter(Boolean).length})}</div>
                <div class="actions-row"><button class="action" @click=${()=>this.fast=null}>${o("close")}</button></div>`}`:this.room.permissions.learn?d`<div class="actions-row">
              <button class="action ${t.firetv?.available?"":"primary"}" @click=${()=>this.learnFast(t)}>${v("mdi:flash")} ${o("fast.learn")}</button>
              ${i.length?d`<button class="action danger" @click=${async()=>{await this.api.forgetFastKeys(t.id),w(this,"ua-changed")}}>${o("fast.forget")}</button>`:p}
            </div>`:p}
    </div>`}async learnFast(t){let i=t.fast_commands??[];this.fast={device:t.id,index:0,results:{},stopped:!1};for(let s=0;s<i.length&&!(!this.fast||this.fast.stopped);s++){this.fast={...this.fast,index:s};let n=!1;try{n=(await this.api.learnFastKey(t.id,i[s])).learned}catch(a){this.fast={...this.fast,stopped:!0,error:a.message};return}if(!this.fast)return;this.fast={...this.fast,results:{...this.fast.results,[i[s]]:n}}}this.fast&&(this.fast={...this.fast,index:i.length}),w(this,"ua-changed")}renderDevice(t){let i=this.room.permissions,s=this.allCommands(t),n=s.filter(c=>t.commands[c]).length,a=s.filter(c=>!t.commands[c]),l=this.open===t.id;return d`<div class="list">
      <div class="row" @click=${()=>this.open=l?null:t.id} style="cursor:pointer">
        <ha-icon .icon=${"mdi:"+{tv:"television",soundbar:"soundbar",av_receiver:"audio-video",streamer:"cast",projector:"projector",fan:"fan"}[t.type]||"mdi:remote"}></ha-icon>
        <div class="grow">${t.name}<div class="sub">${V(t.type)} · ${t.backend==="network"?o("net.from",{entity:t.remote_entity??t.entity_id??""}):t.transmitter??o("device.none")}</div></div>
        <span class="pill ${a.length?"warn":"ok"}">${n}/${s.length}</span>
      </div>
      ${l&&t.backend==="network"?this.renderNetwork(t,s):p}
      ${l&&t.backend!=="network"?d`
          ${i.edit?d`<label class="field">${o("device.transmitter")}
                <select @change=${c=>this.updateDevice(t,{transmitter:c.target.value})}>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>d`<option value=${c.entity_id} ?selected=${c.entity_id===t.transmitter}>${c.name}</option>`)}
                </select></label>
              <label class="field">${o("device.fallback")}
                <select @change=${c=>this.updateDevice(t,{fallback_transmitter:c.target.value||null})}>
                  <option value="">${o("device.none")}</option>
                  ${this.transmitters.filter(c=>c.role==="emitter").map(c=>d`<option value=${c.entity_id} ?selected=${c.entity_id===t.fallback_transmitter}>${c.name}</option>`)}
                </select></label>`:p}
          ${t.code_set?d`<div class="note">${o("device.bound_to")}: ${t.code_set.name} (${t.code_set.licence})</div>`:p}
          ${i.learn?d`<div class="actions-row">
                <button class="action primary" ?disabled=${!a.length} @click=${()=>w(this,"ua-open-learn",{deviceId:t.id,commands:a})}>${o("codes.guided")} (${a.length})</button>
                <button class="action" @click=${()=>w(this,"ua-open-library",{deviceId:t.id})}>${o("codes.library")}</button>
                <button class="action" @click=${()=>w(this,"ua-open-train",{deviceId:t.id})}>${o("codes.train")}</button>
                <button class="action" @click=${()=>w(this,"ua-open-paste",{deviceId:t.id,command:""})}>+ ${o("codes.paste")}</button>
              </div>`:p}
          <div>
            ${s.map(c=>{let m=t.commands[c];return d`<div class="row">
                <div class="grow">${E(c)}<div class="sub">${m?`${this.sourceLabel(m.source)}${m.label?` \xB7 ${m.label}`:""}`:o("device.missing")}</div></div>
                ${i.learn?d`${t.transmitter?.startsWith("remote.")?d`<button class="action" @click=${()=>w(this,"ua-open-learn",{deviceId:t.id,commands:[c]})}>${o("codes.learn")}</button>`:p}
                    <button class="action" @click=${()=>w(this,"ua-open-paste",{deviceId:t.id,command:c})}>${o("codes.paste")}</button>
                    ${m?d`<button class="action danger" @click=${()=>this.clear(t,c)}>${o("codes.clear")}</button>`:p}`:p}
              </div>`})}
          </div>
          ${i.edit?d`<div class="actions-row"><button class="action danger" @click=${()=>this.removeDevice(t)}>${o("device.delete")}</button></div>`:p}`:p}
    </div>`}async updateDevice(t,i){await this.api.updateDevice(t.id,i),w(this,"ua-changed")}async clear(t,i){await this.api.clearCode(t.id,i),w(this,"ua-changed")}async removeDevice(t){await this.api.deleteDevice(t.id),this.open=null,w(this,"ua-changed")}render(){let t=this.room.setup?.devices??[];return d`
      ${t.map(i=>this.renderDevice(i))}
      ${this.room.permissions.edit?d`<div class="actions-row"><button class="action primary" @click=${()=>w(this,"ua-open-add")}>+ ${o("device.add")}</button></div>`:p}`}};T.styles=O,u([b({attribute:!1})],T.prototype,"api",2),u([b({attribute:!1})],T.prototype,"room",2),u([b({attribute:!1})],T.prototype,"transmitters",2),u([b({attribute:!1})],T.prototype,"deviceCommands",2),u([h()],T.prototype,"open",2),u([h()],T.prototype,"editing",2),u([h()],T.prototype,"pairing",2),u([h()],T.prototype,"fast",2),T=u([x("ua-devices-panel")],T);var A=class extends _{constructor(){super(...arguments);this.transmitters=[];this.templates=[];this.actions=[];this.newEntity="";this.dirtyActions=!1}willUpdate(t){t.has("room")&&!this.dirtyActions&&(this.actions=structuredClone(this.room.actions??[]))}async save(t){await this.api.updateRoom(this.room.area_id,t),w(this,"ua-changed")}renderRoles(){let t=this.room.setup,i=t.devices;return d`<h3>${o("roles.title")}</h3>
      <div class="note">${o("roles.note")}</div>
      <div class="list">
        ${Be.map(s=>d`<div class="row">
          <div class="grow">${Y(s)}</div>
          <select style="max-width:55%" @change=${n=>this.save({roles:{...t.role_overrides,[s]:n.target.value||null}})}>
            <option value="" ?selected=${!t.role_overrides[s]}>${o("roles.auto")}${this.room.roles[s]?` (${i.find(n=>n.id===this.room.roles[s])?.name??"action"})`:""}</option>
            ${i.map(n=>d`<option value=${n.id} ?selected=${t.role_overrides[s]===n.id}>${n.name}</option>`)}
            <option value="off" ?selected=${t.role_overrides[s]==="off"}>${o("roles.off")}</option>
            ${s==="power"?this.room.actions.map(n=>d`<option value=${"action:"+n.id} ?selected=${t.role_overrides[s]==="action:"+n.id}>${n.name}</option>`):p}
          </select>
        </div>`)}
      </div>`}renderLights(){let t=this.room.setup.lights,i=new Set(t.exclude),s=(n,a)=>this.save({lights:{enabled:n,exclude:[...a]}});return d`<h3>${o("lights.setup")}</h3>
      <div class="note">${o("lights.setup_note")}</div>
      <div class="list" data-setup="lights">
        <label class="row"><div class="grow">${o("lights.show")}</div>
          <input type="checkbox" style="width:auto" .checked=${t.enabled} @change=${n=>s(n.target.checked,i)} /></label>
        ${t.found.length?t.found.map(n=>d`<label class="row" style=${t.enabled?"":"opacity:.45"}>
              ${v(n.icon)}<div class="grow">${n.name}<div class="sub">${n.entity_id}</div></div>
              <input type="checkbox" style="width:auto" ?disabled=${!t.enabled} .checked=${!i.has(n.entity_id)} @change=${a=>{let l=new Set(i);a.target.checked?l.delete(n.entity_id):l.add(n.entity_id),s(t.enabled,l)}} /></label>`):d`<div class="row"><div class="grow note">${o("lights.none")}</div></div>`}
      </div>`}renderControls(){let t=this.room.setup.entities,i=this.hass?.states??{},s=l=>String(i[l]?.attributes?.friendly_name??l),n=()=>{let l=this.newEntity.trim();!/^[a-z0-9_]+\.[a-z0-9_]+$/.test(l)||t.includes(l)||(this.newEntity="",this.save({entities:[...t,l]}))},a=Object.keys(i).filter(l=>!t.includes(l)).sort();return d`<h3>${o("controls.setup")}</h3>
      <div class="note">${o("controls.setup_note")}</div>
      <div class="list" data-setup="controls">
        ${t.map((l,c)=>d`<div class="row">
          <div class="grow">${s(l)}<div class="sub">${l}</div></div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${c===0} @click=${()=>{let m=[...t];m.splice(c-1,0,...m.splice(c,1)),this.save({entities:m})}}>${v("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("delete")} @click=${()=>this.save({entities:t.filter(m=>m!==l)})}>${v("mdi:close")}</button>
        </div>`)}
        <div class="row">
          <input list="ua-entities" placeholder="switch.kettle" aria-label=${o("controls.pick")} .value=${this.newEntity}
            @input=${l=>this.newEntity=l.target.value}
            @keydown=${l=>{l.key==="Enter"&&n()}} />
          <datalist id="ua-entities">${a.map(l=>d`<option value=${l}>${s(l)}</option>`)}</datalist>
          <button class="action primary" ?disabled=${!this.newEntity.trim()} @click=${n}>${o("controls.add")}</button>
        </div>
      </div>`}renderActions(){let t=this.room.setup.devices,i=s=>{this.actions=s,this.dirtyActions=!0};return d`<h3>${o("actions.title")}</h3>
      ${this.actions.map((s,n)=>d`<div class="list" style="padding:8px 10px">
        <label class="field">${o("actions.name")}<input .value=${s.name} @input=${a=>{s.name=a.target.value,i([...this.actions])}} /></label>
        ${s.steps.map((a,l)=>d`<div class="row">
          ${a.type==="command"?d`<select @change=${c=>{a.device_id=c.target.value,i([...this.actions])}}>
                  ${t.map(c=>d`<option value=${c.id} ?selected=${c.id===a.device_id}>${c.name}</option>`)}</select>
                <input .value=${a.command??""} placeholder="power" @input=${c=>{a.command=c.target.value,i([...this.actions])}} />`:a.type==="service"?d`<input .value=${a.service??""} placeholder="scene.turn_on" @input=${c=>{a.service=c.target.value,i([...this.actions])}} />
                  <input .value=${a.data?JSON.stringify(a.data):""} placeholder='{"entity_id": "scene.movie"}' @change=${c=>{try{a.data=JSON.parse(c.target.value||"{}"),i([...this.actions])}catch{}}} />`:d`<input type="number" .value=${String(a.ms??500)} @input=${c=>{a.ms=Number(c.target.value),i([...this.actions])}} /><span class="sub">ms</span>`}
          <button class="icon-btn" title=${o("delete")} @click=${()=>{s.steps.splice(l,1),i([...this.actions])}}><ha-icon .icon=${"mdi:close"}></ha-icon></button>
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
          <input type="checkbox" style="width:auto" .checked=${t.has(i.entity_id)} @change=${s=>{let n=s.target.checked,a=[...t].filter(l=>l!==i.entity_id);n&&a.push(i.entity_id),this.save({receivers:a})}} />
        </div>`)}
      </div>`}renderPermissions(){let t=this.room.setup.room_permissions,i=s=>d`<div class="row">
      <div class="grow">${o(`perms.${s}`)}</div>
      <select style="max-width:55%" @change=${n=>this.save({permissions:{...t,[s]:{mode:n.target.value,users:t[s]?.users??[]}}})}>
        ${["inherit","admins","everyone","selected"].map(n=>d`<option value=${n} ?selected=${(t[s]?.mode??"inherit")===n}>${o(`perms.${n}`)}</option>`)}
      </select></div>`;return d`<h3>${o("perms.title")}</h3><div class="list">${i("learn")}${i("edit")}</div>`}render(){return!this.room.setup||!this.room.permissions.edit?d``:d`${this.renderRoles()}${this.renderLights()}${this.renderControls()}${this.renderActions()}${this.renderReceivers()}
      <h3>${o("layout.template")}</h3>
      <div class="list"><div class="row"><div class="grow">Room default</div>
        <select style="max-width:55%" @change=${t=>this.save({default_template:t.target.value||null})}>
          ${this.templates.filter(t=>t.owner===null).map(t=>d`<option value=${t.id} ?selected=${t.id===(this.room.setup.default_template??"builtin:full")}>${t.name}</option>`)}
        </select></div></div>
      ${this.room.permissions.admin?this.renderPermissions():p}`}};A.styles=O,u([b({attribute:!1})],A.prototype,"api",2),u([b({attribute:!1})],A.prototype,"room",2),u([b({attribute:!1})],A.prototype,"transmitters",2),u([b({attribute:!1})],A.prototype,"templates",2),u([b({attribute:!1})],A.prototype,"hass",2),u([h()],A.prototype,"actions",2),u([h()],A.prototype,"newEntity",2),u([h()],A.prototype,"dirtyActions",2),A=u([x("ua-room-panel")],A);var L=class extends _{constructor(){super(...arguments);this.path="www/tv_soundbar_remote_dashboard.yaml";this.stateEntity="input_text.ir_remote_state";this.yaml="";this.preview=null;this.message=""}data(){return this.yaml?{dashboard_yaml:this.yaml,state_entity:this.stateEntity}:{dashboard_path:this.path,state_entity:this.stateEntity}}render(){return d`<h3>${o("migrate.title")}</h3>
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
      ${this.message?d`<div class="note">${this.message}</div>`:p}
      ${this.preview?.devices.map(t=>d`<div class="list">
        <div class="row"><div class="grow"><b>${t.device}</b> · ${V(t.type)}<div class="sub">${t.remote_entity} · ${o("migrate.learned",{learned:t.commands.filter(i=>i.learned).length,total:t.commands.length})}</div></div></div>
        <div class="row" style="flex-wrap:wrap;gap:4px">${t.commands.map(i=>d`<span class="pill ${i.learned?"ok":"warn"}">${E(i.command)}</span>`)}</div>
      </div>`)}`}};L.styles=O,u([b({attribute:!1})],L.prototype,"api",2),u([b({attribute:!1})],L.prototype,"room",2),u([h()],L.prototype,"path",2),u([h()],L.prototype,"stateEntity",2),u([h()],L.prototype,"yaml",2),u([h()],L.prototype,"preview",2),u([h()],L.prototype,"message",2),L=u([x("ua-import-panel")],L);var B=class extends _{constructor(){super();this.narrow=!1;this.card=document.createElement("remote-ua-card"),this.card.setConfig({type:"custom:remote-ua-card"})}willUpdate(t){t.has("hass")&&this.hass&&(this.card.hass=this.hass)}toggleMenu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){return d`
      <div class="toolbar">
        ${this.narrow?d`<button class="menu" aria-label="Sidebar" @click=${this.toggleMenu}>${v("mdi:menu")}</button>`:d`<span style="width:4px"></span>`}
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
  `,u([b({attribute:!1})],B.prototype,"hass",2),u([b({type:Boolean})],B.prototype,"narrow",2),u([b({attribute:!1})],B.prototype,"panel",2),B=u([x("remote-ua-panel")],B);var Fe="0.2.10",je=1e3,re=300,Ht="remote_ua.pinned_room";function qe(){try{return window.localStorage.getItem(Ht)}catch{return null}}function Ke(r){try{r?window.localStorage.setItem(Ht,r):window.localStorage.removeItem(Ht)}catch{}}var ae="remote_ua.firetv_later";function We(){try{return JSON.parse(window.localStorage.getItem(ae)??"[]")}catch{return[]}}function Ye(r){try{window.localStorage.setItem(ae,JSON.stringify(r))}catch{}}var $=class extends _{constructor(){super(...arguments);this.config={type:"custom:remote-ua-card"};this.tab="room";this.editing=!1;this.editTab="layout";this.learnMode=!1;this.dialog=null;this.transmitters=[];this.heard=null;this.toast="";this.flash=null;this.draft=null;this.templateName="";this.templateShared=!1;this.pinned=qe();this.denied=!1;this.found=null;this.ftPair=null;this.ftLater=We();this.repeatRun=0;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.presses=new ft(this,{fire:(t,i,s,n)=>this.fire(t,i,s,!n),stop:t=>{this.stopRepeat(),t.classList.remove("pressed")}})}static getStubConfig(){return{}}setConfig(t){this.config={...t}}getCardSize(){return 10}getGridOptions(){return{columns:12,min_columns:6,rows:10}}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.presses.attach(),this.api&&this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),this.unsubEvents?.(),this.unsubEvents=void 0,this.presses.detach()}willUpdate(t){t.has("hass")&&this.hass&&(this.api?this.api.setHass(this.hass):(this.api=new gt(this.hass),this.refresh(),this.subscribe()))}async subscribe(){if(!(!this.api||this.unsubEvents))try{this.unsubEvents=await this.api.subscribe(t=>{t.type==="changed"&&(!t.area_id||t.area_id===this.areaId)&&this.loadRoom(),t.type==="remote_heard"&&(this.heard=t)})}catch{}}async refresh(){if(!this.api)return;try{this.overview=await this.api.overview(),this.denied=!1}catch(n){if(n.code==="unauthorized"){this.denied=!0;return}this.showToast(n.message);return}let t=this.overview.rooms,i=this.config.room??this.pinned??void 0;if(this.guess=void 0,!i)try{this.guess=await this.api.guess()}catch{}let s=i??this.guess?.area_id??this.areaId??this.overview.user.last_room??t.find(n=>n.configured)?.area_id??t[0]?.area_id;this.areaId=t.some(n=>n.area_id===s)?s:t[0]?.area_id,await this.loadRoom()}async loadRoom(){if(!this.api||!this.areaId)return;let t=await this.api.room(this.areaId);if(this.room=t,this.tab!=="room"&&!t.devices.some(i=>i.id===this.tab)&&(this.tab="room"),(t.permissions.edit||t.permissions.learn)&&!this.transmitters.length&&(this.transmitters=await this.api.transmitters()),!t.permissions.edit&&!t.permissions.learn&&(this.learnMode=!1),this.found=null,t.permissions.edit)try{this.found=await this.api.suggestions(t.area_id)}catch{}}async addFound(t){if(!(!this.api||!this.room))try{let i=t.kind==="broadlink"?await this.api.createDevice(this.room.area_id,{name:t.name,device_type:t.type,backend:"broadlink",transmitter:t.remote_entity,broadlink_device:t.broadlink_device,import_learned:!0}):await this.api.createDevice(this.room.area_id,{name:t.name,device_type:t.type,backend:"network",entity_id:t.entity_id});this.showToast(o("found.added",{name:t.name,count:i.commands})),await this.refresh()}catch(i){this.showToast(i.message)}}renderFound(){let t=this.found??[];return d`<div class="found">
      <h3>${o("found.title")}</h3>
      <div class="note">${o("found.note")}</div>
      <div class="list">
        ${t.map(i=>d`<div class="row" data-found=${i.kind==="broadlink"?`${i.remote_entity}:${i.broadlink_device}`:i.entity_id}>
          ${v(i.kind==="broadlink"?"mdi:remote":"mdi:lan")}
          <div class="grow">${i.name}
            <div class="note">${i.kind==="broadlink"?o("found.learned",{count:i.learned??0,remote:i.remote_entity??""}):o("found.network")}${i.here||!i.area_name?"":` \xB7 ${o("found.in",{room:i.area_name})}`}</div>
          </div>
          <button class="action primary" @click=${()=>this.addFound(i)}>${o("found.add")}</button>
        </div>`)}
      </div>
      <div class="actions-row"><button class="action" @click=${()=>{this.editing=!0,this.editTab="devices",this.openAdd()}}>${o("found.other")}</button></div>
    </div>`}async pickRoom(t){this.areaId=t,this.tab="room",this.draft=null,this.guess=void 0,await this.api?.updateUser({last_room:t,manual:!0}),await this.loadRoom()}showToast(t){this.toast=t,window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast="",3500)}handlers(){return{learnMode:this.learnMode,flash:this.flash,states:this.hass?.states,dim:(t,i)=>{!this.api||!this.room||this.api.control(this.room.area_id,t,"brightness",i).catch(s=>this.showToast(s.message))},down:(t,i)=>this.presses.down(t,i),move:t=>this.presses.move(t),up:t=>this.presses.up(t),cancel:t=>this.presses.cancel(t),activate:t=>this.fire(t,void 0,!1)}}fire(t,i,s,n=!0){if(!this.api||!this.room)return;if(t.target){if(t.available===!1)return;this.api.control(this.room.area_id,t.target).catch(g=>this.showToast(g.message)),navigator.vibrate?.(10),this.blink(i);return}if(t.action_id){this.api.runAction(this.room.area_id,t.action_id).catch(g=>this.showToast(g.message)),this.blink(i);return}if(!t.device_id||!t.command)return;if(this.learnMode){this.dialog={kind:"learn",deviceId:t.device_id,commands:[t.command]};return}if(!t.available)return;let a=()=>this.api.send(t.device_id,t.command).catch(g=>{this.stopRepeat(),this.showToast(g.message)});this.stopRepeat();let l=a();if(navigator.vibrate?.(10),!s||!i){this.blink(i);return}i.classList.add("pressed");let c=this.repeatRun,m=(g,f,k)=>{g.then(()=>{if(c!==this.repeatRun)return;let S=Math.max(0,k-(performance.now()-f));this.repeatTimer=window.setTimeout(()=>m(a(),performance.now(),re),S)})};m(l,performance.now(),n?je:re)}blink(t){t&&(t.classList.add("pressed"),window.setTimeout(()=>{t.classList.remove("pressed")},150))}stopRepeat(){this.repeatRun++,this.repeatTimer!==void 0&&(window.clearTimeout(this.repeatTimer),this.repeatTimer=void 0)}get layoutDraft(){return this.draft??structuredClone(this.room?.layout??{sections:[]})}editSection(t,i){let s=this.layoutDraft;i(s.sections[t],s.sections),this.draft={sections:[...s.sections]}}sectionName(t){return t.actions?Y("actions"):t.lights?o("lights.title"):t.entities?o("controls.title"):t.role?Y(t.role):this.room?.devices.find(i=>i.id===t.device_id)?.name??t.title??t.id}async saveLayout(){!this.api||!this.room||!this.draft||(await this.api.saveLayout(this.room.area_id,this.draft),this.draft=null,this.showToast(o("layout.saved")),await this.refresh())}async saveDefaultLayout(){if(!(!this.api||!this.room))try{await this.api.saveDefaultLayout(this.room.area_id,this.layoutDraft),this.draft=null,this.showToast(o("layout.saved_default")),await this.refresh()}catch(t){this.showToast(t.message)}}async saveTemplate(){if(!(!this.api||!this.room))try{let t=await this.api.saveTemplate({name:this.templateName,kind:this.room.template.kind==="room"?"room":"role",shared:this.templateShared,area_id:this.room.area_id,layout:this.layoutDraft});await this.api.chooseTemplate(this.room.area_id,t.id),this.templateName="",this.draft=null,await this.refresh()}catch(t){this.showToast(t.message)}}renderLayoutEditor(){let t=this.room,i=this.layoutDraft,s=(this.overview?.templates??[]).filter(n=>n.kind!=="room"||n.area_id===t.area_id);return d`
      <label class="field">${o("layout.template")}
        <select @change=${async n=>{await this.api.chooseTemplate(t.area_id,n.target.value),this.draft=null,await this.loadRoom()}}>
          ${s.map(n=>d`<option value=${n.id} ?selected=${n.id===t.template.id}>${n.name}${n.owner===null?"":" (mine)"}</option>`)}
        </select>
      </label>
      <div class="note">${t.template.shared?o("layout.following"):o("layout.mine")}</div>
      <div class="list">
        ${i.sections.map((n,a)=>d`<div class="row" data-layout-row=${n.id}>
          <div class="grow" style=${n.hidden?"opacity:.45":""}>${this.sectionName(n)}${n.hidden?d` <span class="pill">${o("layout.hidden")}</span>`:p}</div>
          <button class="icon-btn" title=${o("layout.up")} ?disabled=${a===0} @click=${()=>this.editSection(a,(l,c)=>c.splice(a-1,0,...c.splice(a,1)))}>${v("mdi:arrow-up")}</button>
          <button class="icon-btn" title=${o("layout.down")} ?disabled=${a===i.sections.length-1} @click=${()=>this.editSection(a,(l,c)=>c.splice(a+1,0,...c.splice(a,1)))}>${v("mdi:arrow-down")}</button>
          <button class="icon-btn" title=${n.hidden?o("layout.show"):o("layout.hide")} @click=${()=>this.editSection(a,l=>l.hidden=!l.hidden)}>${v(n.hidden?"mdi:eye-off":"mdi:eye")}</button>
        </div>`)}
      </div>
      <div class="actions-row">
        <button class="action primary" ?disabled=${!this.draft} @click=${this.saveLayout}>${o("layout.save")}</button>
        ${t.permissions.edit?d`<button class="action" @click=${this.saveDefaultLayout}>${o("layout.save_default")}</button>`:p}
      </div>
      <h3>${o("layout.save_template")}</h3>
      <label class="field">${o("device.name")}<input .value=${this.templateName} @input=${n=>this.templateName=n.target.value} /></label>
      ${t.permissions.edit?d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.templateShared} @change=${n=>this.templateShared=n.target.checked} />${o("layout.shared")}</label>`:p}
      <div class="actions-row"><button class="action" ?disabled=${!this.templateName} @click=${this.saveTemplate}>${o("save")}</button></div>
      ${this.renderMe()}`}async updateMe(t){await this.api?.updateUser(t),this.overview=await this.api.overview()}renderMe(){let t=this.overview.user,i=this.room,s=this.guess,n=s?.area_sensors??[];return d`<h3>${o("me.title")}</h3>
      ${s?.room?d`<div class="note">${o("me.now",{room:s.room,level:s.guess.level})}</div>`:p}
      <label class="field">${o("me.hold")}
        <select data-field="hold" @change=${a=>this.updateMe({hold:a.target.value})}>
          ${["guess_on_open","guess_after","sticky"].map(a=>d`<option value=${a} ?selected=${a===t.hold}>${o(`hold.${a}`)}</option>`)}
        </select></label>
      ${t.hold==="guess_after"?d`<label class="field">${o("me.minutes")}<input type="number" min="1" .value=${String(t.hold_minutes)}
            @change=${a=>this.updateMe({hold_minutes:Number(a.target.value)||10})} /></label>`:p}
      ${n.length?d`<label class="field">${o("me.sensor")}
            <select @change=${a=>this.updateMe({area_entity:a.target.value||null})}>
              <option value="">${o("me.sensor_auto")}</option>
              ${n.map(a=>d`<option value=${a} ?selected=${a===t.area_entity}>${a}</option>`)}
            </select></label>`:p}
      ${this.config.room?p:d`<label class="row"><input type="checkbox" style="width:auto" .checked=${this.pinned===i.area_id}
              @change=${a=>{this.pinned=a.target.checked?i.area_id:null,Ke(this.pinned)}} />${o("me.pin",{room:i.name??""})}</label>
            <div class="note">${o("me.pin_note")}</div>`}`}renderHeader(){let t=this.overview?.rooms??[],i=this.room,s=c=>c.configured||c.candidates||c.area_id===this.areaId,n=t.filter(s),a=t.filter(c=>!s(c)),l=i&&(i.permissions.edit||i.permissions.learn);return d`<div class="header">
      ${this.config.room||this.pinned?d`<div class="grow" style="flex:1;font-size:16px">${this.config.title??i?.name??""}${this.pinned&&!this.config.room?d` ${v("mdi:pin")}`:p}</div>`:d`<div class="rooms ${this.guess?.prominent?"prominent":""}" role="tablist" aria-label=${o("room.pick")}>
            ${n.map(c=>d`<button class="chip ${c.area_id===this.areaId?"on":""} ${c.configured?"":"dim"}"
              role="tab" aria-selected=${c.area_id===this.areaId} title=${c.name} @click=${()=>this.pickRoom(c.area_id)}>${this.guess?.applied&&c.area_id===this.areaId?v("mdi:map-marker"):p}${c.name}</button>`)}
            ${a.length?d`<select class="chip more" aria-label=${o("rooms.more")} @change=${c=>{let m=c.target.value;m&&this.pickRoom(m)}}>
                  <option value="" selected>${o("rooms.more")}</option>
                  ${a.map(c=>d`<option value=${c.area_id}>${c.name}</option>`)}
                </select>`:p}
          </div>`}
      ${l&&i?.permissions.learn?d`<button class="icon-btn ${this.learnMode?"on":""}" title="Learn mode" aria-pressed=${this.learnMode}
            @click=${()=>this.learnMode=!this.learnMode}>${v("mdi:school")}</button>`:p}
      <button class="icon-btn ${this.editing?"on":""}" title=${this.editing?o("edit.done"):o("edit.open")}
        aria-pressed=${this.editing} @click=${()=>{this.editing=!this.editing,this.draft=null}}>${v(this.editing?"mdi:check":"mdi:pencil")}</button>
    </div>`}renderRemote(){let t=this.room,i=this.handlers();if(!t.devices.length&&!t.actions.length){let a=this.found?.length?this.renderFound():p;return t.sections.length?d`${Mt(t.sections,i)}${a}`:a!==p?a:d`<div class="empty">${t.permissions.edit?o("room.empty_can_edit"):o("room.empty")}</div>`}let s=d`<div class="tabs">
      <button class="tab ${this.tab==="room"?"on":""}" @click=${()=>this.tab="room"}>${v("mdi:sofa")}${o("tab.room")}</button>
      ${t.devices.map(a=>d`<button class="tab ${this.tab===a.id?"on":""}" @click=${()=>this.tab=a.id}>${v(a.icon)}${a.name}</button>`)}
    </div>`,n=this.tab==="room"?t.sections:t.devices.find(a=>a.id===this.tab)?.remote??[];return d`${s}${this.tab==="room"?this.renderFocus():p}${Mt(n,i)}`}renderFocus(){let t=this.room,i=t.focus;return!i||i.options.length<2?p:d`<div class="focus" role="radiogroup" aria-label=${o("focus.label")}>
      <span class="focus-label">${o("focus.label")}</span>
      ${i.options.map(s=>{let n=t.devices.find(l=>l.id===s),a=s===i.device_id;return d`<button class="chip ${a?"on":""}" role="radio" aria-checked=${a}
          @click=${async()=>{a||!this.api||(await this.api.setFocus(t.area_id,s),await this.loadRoom())}}>${v(n?.icon??"mdi:television")}${n?.name??s}</button>`})}
    </div>`}renderEdit(){let t=this.room,i=[["layout",o("edit.layout"),!0],["devices",o("edit.devices"),t.permissions.edit||t.permissions.learn],["room",o("edit.room"),t.permissions.edit],["import",o("edit.import"),t.permissions.admin]],s=Object.fromEntries(Object.entries(this.overview?.device_types??{}).map(([n,a])=>[n,a.commands]));return d`<div class="panel">
      ${this.found?.length&&(t.devices.length||t.actions.length)?this.renderFound():p}
      <div class="tabs">${i.filter(([,,n])=>n).map(([n,a])=>d`<button class="tab ${this.editTab===n?"on":""}" @click=${()=>this.editTab=n}>${a}</button>`)}</div>
      ${this.editTab==="layout"?this.renderLayoutEditor():p}
      ${this.editTab==="devices"?d`<ua-devices-panel .api=${this.api} .room=${t} .transmitters=${this.transmitters} .deviceCommands=${s}></ua-devices-panel>`:p}
      ${this.editTab==="room"?d`<ua-room-panel .api=${this.api} .hass=${this.hass} .room=${t} .transmitters=${this.transmitters} .templates=${this.overview?.templates??[]}></ua-room-panel>`:p}
      ${this.editTab==="import"?d`<ua-import-panel .api=${this.api} .room=${t}></ua-import-panel>`:p}
    </div>`}renderDialog(){let t=this.dialog,i=this.room;if(!t||!i)return p;let s="deviceId"in t?i.setup?.devices.find(a=>a.id===t.deviceId):void 0,n={api:this.api,room:i,transmitters:this.transmitters};switch(t.kind){case"add":return d`<ua-add-device .api=${n.api} .room=${i} .transmitters=${this.transmitters} .suggestions=${t.suggestions}></ua-add-device>`;case"learn":return s?d`<ua-learn .api=${n.api} .room=${i} .transmitters=${this.transmitters} .device=${s} .commands=${t.commands}></ua-learn>`:p;case"paste":return s?d`<ua-paste .api=${n.api} .room=${i} .device=${s} .command=${t.command}></ua-paste>`:p;case"library":return s?d`<ua-library .api=${n.api} .room=${i} .device=${s}></ua-library>`:p;case"train":return s?d`<ua-train .api=${n.api} .room=${i} .transmitters=${this.transmitters} .device=${s}></ua-train>`:p}}async openAdd(){if(!this.api||!this.room)return;let t=[];try{t=await this.api.suggestions(this.room.area_id)}catch{}this.dialog={kind:"add",suggestions:t}}missingFor(t){return this.room?.devices.find(i=>i.id===t)?.missing??[]}renderFireTvBanner(){let t=this.room?.devices.find(l=>l.firetv_pair&&(!this.ftLater.includes(l.id)||this.ftPair?.device===l.id));if(!t||!this.api)return p;let i=this.ftPair?.device===t.id?this.ftPair:null,s=async()=>{this.ftPair={device:t.id,pin:"",shown:!1,busy:!0};try{await this.api.firetvPin(t.id),this.ftPair={device:t.id,pin:"",shown:!0}}catch(l){this.ftPair={device:t.id,pin:"",shown:!1,message:l.message}}},n=async()=>{if(i){this.ftPair={...i,busy:!0};try{await this.api.firetvPair(t.id,i.pin.trim()),this.ftPair=null,this.showToast(o("firetv.paired")),await this.loadRoom()}catch(l){this.ftPair={...i,busy:!1,message:l.message}}}},a=()=>{this.ftLater=[...this.ftLater.filter(l=>l!==t.id),t.id],Ye(this.ftLater),this.ftPair=null};return d`<div class="banner firetv" data-firetv-banner>
      ${v("mdi:television-play")}
      <div class="grow">
        <div>${o("firetv.banner",{name:t.name})}</div>
        ${i?.shown?d`<div class="actions-row">
              <label class="field" style="margin:0">${o("firetv.pin")}
                <input inputmode="numeric" autocomplete="one-time-code" .value=${i.pin}
                  @input=${l=>this.ftPair={...i,pin:l.target.value}}
                  @keydown=${l=>{l.key==="Enter"&&i.pin.trim()&&n()}} /></label>
              <button class="action primary" ?disabled=${!i.pin.trim()||i.busy} @click=${n}>${o("firetv.pair")}</button>
              <button class="action" @click=${()=>this.ftPair=null}>${o("cancel")}</button>
            </div>`:d`<div class="actions-row">
              <button class="action primary" ?disabled=${i?.busy} @click=${s}>${o("firetv.show_pin")}</button>
              <button class="action" @click=${a}>${o("heard.dismiss")}</button>
            </div>`}
        ${i?.message?d`<div class="note">${i.message}</div>`:p}
      </div>
    </div>`}render(){return this.denied?d`<ha-card><div class="empty denied">${v("mdi:lock")}<div>${o("access.denied")}</div></div></ha-card>`:this.room?d`<ha-card
      @ua-changed=${()=>{this.loadRoom()}}
      @ua-dialog-closed=${t=>{this.dialog=null,t.detail?.changed&&this.loadRoom()}}
      @ua-open-add=${()=>{this.openAdd()}}
      @ua-open-learn=${t=>this.dialog={kind:"learn",deviceId:t.detail.deviceId,commands:t.detail.commands??this.missingFor(t.detail.deviceId)}}
      @ua-open-paste=${t=>this.dialog={kind:"paste",deviceId:t.detail.deviceId,command:t.detail.command}}
      @ua-open-library=${t=>this.dialog={kind:"library",deviceId:t.detail.deviceId}}
      @ua-open-train=${t=>this.dialog={kind:"train",deviceId:t.detail.deviceId}}
    >
      ${this.guess?.prominent&&!this.pinned&&!this.config.room?d`<div class="banner unsure">${v("mdi:map-marker-question")}<span class="grow">${o("guess.unsure")}</span></div>
          ${this.guess.area_sensors.length&&!this.guess.signals.bermuda_entity?d`<label class="field phone">${o("guess.phone")}
                <select @change=${async t=>{let i=t.target.value;i&&(await this.updateMe({area_entity:i}),await this.refresh())}}>
                  <option value="">${o("guess.phone_none")}</option>
                  ${this.guess.area_sensors.map(t=>d`<option value=${t}>${this.hass?.states?.[t]?.attributes?.friendly_name??t}</option>`)}
                </select></label>`:p}`:p}
      ${this.renderHeader()}
      ${this.heard?d`<div class="banner"><span class="grow">${o("heard.banner",{room:this.heard.room,protocol:this.heard.protocol})}</span>
            <button class="action primary" @click=${async()=>{await this.pickRoom(this.heard.area_id),this.heard=null,this.editing=!0,this.openAdd()}}>${o("heard.setup")}</button>
            <button class="action" @click=${()=>this.heard=null}>${o("heard.dismiss")}</button></div>`:p}
      ${this.editing?p:this.renderFireTvBanner()}
      ${this.renderRemote()}
      ${this.editing?this.renderEdit():p}
      ${this.toast?d`<div class="toast" role="status">${this.toast}</div>`:p}
      ${this.renderDialog()}
    </ha-card>`:d`<ha-card><div class="empty">…</div></ha-card>`}};$.styles=O,u([b({attribute:!1})],$.prototype,"hass",2),u([h()],$.prototype,"config",2),u([h()],$.prototype,"overview",2),u([h()],$.prototype,"room",2),u([h()],$.prototype,"areaId",2),u([h()],$.prototype,"tab",2),u([h()],$.prototype,"editing",2),u([h()],$.prototype,"editTab",2),u([h()],$.prototype,"learnMode",2),u([h()],$.prototype,"dialog",2),u([h()],$.prototype,"transmitters",2),u([h()],$.prototype,"heard",2),u([h()],$.prototype,"toast",2),u([h()],$.prototype,"flash",2),u([h()],$.prototype,"draft",2),u([h()],$.prototype,"templateName",2),u([h()],$.prototype,"templateShared",2),u([h()],$.prototype,"guess",2),u([h()],$.prototype,"pinned",2),u([h()],$.prototype,"denied",2),u([h()],$.prototype,"found",2),u([h()],$.prototype,"ftPair",2),u([h()],$.prototype,"ftLater",2),$=u([x("remote-ua-card")],$);window.customCards=window.customCards??[];window.customCards.some(r=>r.type==="remote-ua-card")||window.customCards.push({type:"remote-ua-card",name:"Universal Remote",description:"A remote for the room you are in.",preview:!1});console.info(`%c REMOTE-UA-CARD %c ${Fe} `,"background:#03a9f4;color:#fff","");export{$ as RemoteUaCard};
