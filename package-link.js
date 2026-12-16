if(document.documentElement.lang==='en'){
  document.querySelectorAll('a[href="/packages"]').forEach((a)=>{a.href='/packages-en'})
  document.querySelectorAll('a[data-legal]').forEach((a)=>{a.href='/'+a.dataset.legal+'-en'})
}
