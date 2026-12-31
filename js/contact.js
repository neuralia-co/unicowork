'use strict';
(() => {
  const EMAIL = 'ljp-studio@protonmail.com';
  const OFFRES = Object.freeze({journee:'Journée de coworking (10 € HT)',visite:'Visite sur rendez-vous',mensuel:'Bureau dédié mensuel (200 € HT/mois)',annuel:'Bureau dédié annuel (2 000 € HT/an)',question:'Autre demande'});
  function offerFromSearch(search) { const offer=new URLSearchParams(search).get('offre'); return Object.hasOwn(OFFRES,offer)?offer:'visite'; }
  const TALLY_FORMULAS=Object.freeze({journee:'Journée – 10 € HT',visite:'Visite sur rendez-vous',mensuel:'Bureau dédié mensuel – 200 € HT/mois',annuel:'Bureau dédié annuel – 2 000 € HT/an',question:'Autre demande'});
  function tallyUrls(search){
    const offer=new URLSearchParams(search).get('offre');
    const query=new URLSearchParams({transparentBackground:'1'});
    const direct=new URLSearchParams();
    if(Object.hasOwn(TALLY_FORMULAS,offer)){query.set('formule',TALLY_FORMULAS[offer]);direct.set('formule',TALLY_FORMULAS[offer]);}
    return {embed:'https://tally.so/embed/o9oxaO?'+query.toString(),direct:'https://tally.so/r/o9oxaO'+(direct.size?'?'+direct.toString():'')};
  }
  function buildRequest({offre,nom,date,heure,personnes,message}) {
    if (!Object.hasOwn(OFFRES,offre)) throw new Error('Choisissez votre formule.');
    const cleanNom=String(nom).trim(); const count=Number(personnes);
    if (!cleanNom || cleanNom.length>100 || !Number.isInteger(count) || count<1 || count>100) throw new Error('Indiquez un nom et un nombre de personnes valides.');
    const d=String(date||''); const h=String(heure||''); const m=String(message||'').trim();
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error('Date invalide.');
    if (h && !/^\d{2}:\d{2}$/.test(h)) throw new Error('Heure invalide.');
    if(m.length>1000)throw new Error('Le message est trop long.');
    const subject='Unicowork – '+OFFRES[offre];
    const body=['Bonjour,','', 'Je souhaite vous contacter au sujet de : '+OFFRES[offre]+'.','Nom : '+cleanNom,'Date souhaitée : '+(d?d.split('-').reverse().join('/'):'à confirmer'),'Heure souhaitée : '+(h||'à confirmer'),'Nombre de personnes : '+count,...(m?['','Précisions : '+m]:[]),'','Merci de me confirmer la disponibilité.','Cordialement,',cleanNom].join('\r\n');
    const mailto='mailto:'+EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    const gmail='https://mail.google.com/mail/?'+new URLSearchParams({view:'cm',fs:'1',to:EMAIL,su:subject,body}).toString();
    return {subject,body,mailto,gmail};
  }
  if(typeof module==='object'&&module.exports){module.exports={offerFromSearch,buildRequest,OFFRES,tallyUrls,TALLY_FORMULAS};return;}
  const by=id=>document.getElementById(id);
  const tally=tallyUrls(location.search); const frame=by('tally-request'), link=by('tally-open');
  if(frame && frame.getAttribute('src')!==tally.embed) frame.src=tally.embed;
  if(link) link.href=tally.direct;
  const form=by('request-form');if(!form)return;
  const status=by('form-status'),prepared=by('prepared-actions');let request=null;
  by('offre').value=offerFromSearch(location.search);by('request-fields').disabled=false;
  form.addEventListener('input',()=>{if(request){request=null;prepared.hidden=true;status.textContent='Votre demande a changé : préparez le message à nouveau.'}});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!form.reportValidity())return;
    try{request=buildRequest(Object.fromEntries(['offre','nom','date','heure','personnes','message'].map(id=>[id,by(id).value])));by('prepared-subject').value=request.subject;by('prepared-body').value=request.body;by('open-mail').href=request.mailto;by('open-gmail').href=request.gmail;prepared.hidden=false;status.textContent='Brouillon prêt. Choisissez votre messagerie ou copiez le message. Il n’a pas encore été envoyé.';by('preview-title').setAttribute('tabindex','-1');by('preview-title').focus();}
    catch(e){status.textContent=e.message;prepared.hidden=true;request=null;}
  });
  by('copy-request').addEventListener('click',async()=>{
    if(!request)return;const value='À : '+EMAIL+'\nObjet : '+request.subject+'\n\n'+request.body;
    try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(value);status.textContent='Message copié. Collez-le dans votre messagerie et envoyez-le.';}
    catch{by('prepared-body').focus();by('prepared-body').select();status.textContent='Copie automatique indisponible : copiez le texte sélectionné, ainsi que l’objet et l’adresse affichés.';}
  });
})();
