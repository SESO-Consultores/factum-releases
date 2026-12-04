// Lee canal/estable.json (o beta.json si aún no hay estable) y arma el botón de descarga.
// La firma la verifica la app al actualizarse; la landing solo muestra lo publicado.
(function () {
  var PREFIJO = 'https://github.com/SESO-Consultores/factum-releases/releases/download/';
  var estado = document.getElementById('estado-descarga');
  var boton = document.getElementById('boton-descarga');
  var notas = document.getElementById('notas');
  var huella = document.getElementById('huella');

  function megabytes(bytes) {
    return (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB';
  }

  function decodificar(base64) {
    var binario = atob(base64);
    var bytes = Uint8Array.from(binario, function (c) { return c.charCodeAt(0); });
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }

  function leerCanal(canal) {
    return fetch('canal/' + canal + '.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) {
        // Solo la falta del estable da paso a la beta; otro fallo no.
        if (canal === 'estable' && r.status === 404) return leerCanal('beta');
        throw new Error('sin manifiesto');
      }
      return r.json().then(function (sobre) {
        return { sobre: sobre, beta: canal === 'beta' };
      });
    });
  }

  leerCanal('estable')
    .then(function (leido) {
      var sobre = leido.sobre;
      var carga = decodificar(sobre.carga);
      if (String(carga.url).indexOf(PREFIJO) !== 0 || !/^[0-9a-f]{64}$/.test(carga.sha256)) {
        throw new Error('manifiesto no válido');
      }
      boton.href = carga.url;
      boton.textContent = 'Descargar ' + (leido.beta ? 'beta ' : 'versión ') + carga.version + ' (' + megabytes(carga.tamano) + ')';
      boton.hidden = false;
      estado.textContent = (leido.beta ? 'Versión de prueba (beta) ' : 'Versión ') + carga.version + ' · ' + new Date(carga.fecha).toLocaleDateString('es-GT');
      notas.textContent = carga.notas || '';
      huella.textContent = 'SHA-256: ' + carga.sha256;
    })
    .catch(function () {
      estado.textContent = 'Todavía no hay una versión publicada.';
    });
})();
