/* rastreo-pago.js — datos de visita de la página de pago (códigos PG-) */
(function () {
  var WEBHOOK = 'https://hook.us1.make.com/l7b8gps8gjqwtcj95xslmj9p5nmhh5fv';

  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function cookie(n) {
    var m = document.cookie.match(new RegExp('(^| )' + n + '=([^;]+)'));
    return m ? m[2] : '';
  }

  // Parámetros de la URL: se guardan los últimos que llegaron
  var actuales = location.search.slice(1);
  if (/(^|&)(utm_|fbclid)/.test(actuales)) guardar('url_params', actuales);
  var params = new URLSearchParams(leer('url_params') || actuales);

  // En páginas sin botón de pago solo se guardan los parámetros
  if (!document.getElementById('stripe')) return;

  var codigo = leer('pago_code');
  if (!codigo) {
    codigo = 'PG-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    guardar('pago_code', codigo);
  }

  // El código viaja con el pago
  var stripe = document.getElementById('stripe');
  var url = new URL(stripe.href);
  url.searchParams.set('client_reference_id', codigo);
  stripe.href = url.toString();

  document.querySelectorAll('.wa').forEach(function (a) {
    a.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(
      'Hola, envío mi comprobante de ' + C.curso + '. Código: ' + codigo + '. Mi correo es: ');
  });

  // Se espera un momento para que el píxel cree la cookie _fbp
  setTimeout(async function () {
    var ip = '', pais = '';
    try {
      var geo = await (await fetch('https://ipapi.co/json/')).json();
      ip = geo.ip || ''; pais = geo.country_name || '';
    } catch (e) {}

    var fbclid = params.get('fbclid');
    var fbc = cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : '');

    fetch(WEBHOOK, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: new URLSearchParams({
        tipo: 'pageview',
        order_code: codigo,
        timestamp: new Date().toISOString(),
        ip: ip,
        pais: pais,
        fbp: cookie('_fbp'),
        fbc: fbc,
        user_agent: navigator.userAgent,
        fuente: 'pagina-pago-curso',
        trafico: 'pago',
        referrer: document.referrer || 'directo',
        utm_source: params.get('utm_source') || '',
        utm_medium: params.get('utm_medium') || '',
        utm_campaign: params.get('utm_campaign') || '',
        utm_term: params.get('utm_term') || '',
        utm_content: params.get('utm_content') || '',
        placement: params.get('placement') || '',
        url_params: params.toString()
      })
    }).catch(function () {});
  }, 1500);
})();
