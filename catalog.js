// GitHub Pages builds catalog.json from static HTML. Static links also work offline.
(async () => {
  if (!/^https?:$/.test(location.protocol)) return;
  const section = document.querySelector('#editions');
  const root = section ? '' : '../';
  const datePattern = /^world-economy\/ec-review-(\d\d)-(\d\d)-(\d{4})\.html$/;
  try {
    const response = await fetch(root+'catalog.json');
    if (!response.ok) return;
    const files = (await response.json()).filter(Boolean).map(path=>path.replace(/^\//,''))
      .filter(path=>/^[\w .\/-]+\.html$/.test(path) && !path.includes('..'));
    const reports = files.filter(path=>datePattern.test(path))
      .map(path=>({path,date:path.replace(datePattern,'$3-$2-$1')}))
      .sort((a,b)=>b.date.localeCompare(a.date));
    const label = date=>new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',
      {day:'numeric', month:'short',year:'numeric',timeZone:'UTC'});
    function link(path,title) {
      const a = document.createElement('a');
      a.href = root+path;
      a.textContent = title;
      return a;
    }
    if (reports.length) {
      const {path,date} = reports[0];
      if (section) {
        const stamp = document.querySelector('#economy time');
        stamp.dateTime = date;
        stamp.textContent = label(date);
        document.querySelector('#economy .cover').href = path;
      }
      document.querySelector('.archive').replaceChildren(...reports.map(r=>link(r.path,label(r.date))));
    }
    if (!section) return;
    const extra = files.filter(path=>!datePattern.test(path) &&
      !['index.html','lchf.html','world-economy/index.html','world-economy/glossary.html'].includes(path));
    const more = document.querySelector('#other');
    more.hidden = !extra.length;
    more.querySelector('.archive').replaceChildren(...extra.sort().map(path=>
      link(path,path.replace(/(\/index)?\.html$/,'').replaceAll('/',' / ').replace(/[-_]/g,' '))));
  } catch { /* The HTML includes a static snapshot for non-Jekyll hosts. */ }
})();
