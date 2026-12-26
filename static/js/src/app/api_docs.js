/**
 * Gophish Enterprise Built-in Self-Hosted OpenAPI Explorer
 */
(function (window, $) {
    'use strict';

    var t = function (k) {
        return window.i18n ? window.i18n.t(k) : k;
    };

    var specCache = null;

    function methodClass(m) {
        return 'gp-method-' + m.toLowerCase();
    }

    function renderSpec(spec) {
        specCache = spec;
        var origin = window.location.origin;
        var maskedKey = (user && user.api_key) ? (user.api_key.slice(0, 8) + '...' + user.api_key.slice(-4)) : '<YOUR_API_KEY>';
        $('#curlExample').text(
            'curl -k -H "Authorization: Bearer ' + maskedKey + '" ' + origin + '/api/campaigns/summary'
        );

        var groups = {};
        var paths = spec.paths || {};
        Object.keys(paths).forEach(function (path) {
            var ops = paths[path];
            Object.keys(ops).forEach(function (method) {
                var op = ops[method];
                var tag = (op.tags && op.tags[0]) ? op.tags[0] : 'General';
                if (!groups[tag]) groups[tag] = [];
                groups[tag].push({
                    method: method.toUpperCase(),
                    path: '/api' + path,
                    summary: op.summary || ''
                });
            });
        });

        var $container = $('#apiEndpointsContainer').empty();
        Object.keys(groups).forEach(function (tag) {
            var $panel = $('<div class="gp-panel"></div>');
            $panel.append('<h3 style="margin-top:0;margin-bottom:14px;font-size:16px;font-weight:700;">' + escapeHtml(tag) + '</h3>');
            var $table = $('<table class="table"><thead><tr><th style="width:90px;">Method</th><th style="width:320px;">Endpoint</th><th>' + escapeHtml(t('Description')) + '</th><th style="width:110px;"></th></tr></thead><tbody></tbody></table>');
            var $tbody = $table.find('tbody');

            groups[tag].forEach(function (ep) {
                var canTry = ep.method === 'GET' && ep.path.indexOf('{') === -1;
                var tryBtn = canTry
                    ? '<button class="btn btn-default btn-xs gp-try-api" data-path="' + escapeHtml(ep.path) + '"><i class="fa fa-play"></i> ' + escapeHtml(t('Try')) + '</button>'
                    : '';
                $tbody.append(
                    '<tr>' +
                    '<td><span class="gp-method-badge ' + methodClass(ep.method) + '">' + escapeHtml(ep.method) + '</span></td>' +
                    '<td class="gp-mono" style="font-weight:600;">' + escapeHtml(ep.path) + '</td>' +
                    '<td>' + escapeHtml(ep.summary) + '</td>' +
                    '<td style="text-align:right;">' + tryBtn + '</td>' +
                    '</tr>'
                );
            });
            $panel.append($table);
            $container.append($panel);
        });
    }

    $(document).ready(function () {
        api.openapi.get()
            .success(function (spec) {
                $('#loading').hide();
                renderSpec(spec);
            })
            .error(function () {
                $('#loading').hide();
                errorFlash(t('Error loading OpenAPI specification'));
            });

        $('#downloadOpenApiBtn').on('click', function () {
            if (!specCache) return;
            var blob = new Blob([JSON.stringify(specCache, null, 2)], { type: 'application/json;charset=utf-8' });
            var url = window.URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'gophish-openapi.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        });

        $(document).on('click', '.gp-try-api', function () {
            var $btn = $(this);
            var path = $btn.attr('data-path');
            var orig = $btn.html();
            $btn.prop('disabled', true).html('<i class="fa fa-spinner fa-spin"></i>');
            fetch(path, { headers: { 'Authorization': 'Bearer ' + user.api_key } })
                .then(function (r) { return r.text().then(function (txt) { return { status: r.status, text: txt }; }); })
                .then(function (res) {
                    $btn.prop('disabled', false).html(orig);
                    var preview = res.text.length > 2500 ? res.text.slice(0, 2500) + '\n... (truncated)' : res.text;
                    Swal.fire({
                        title: 'GET ' + path + ' (' + res.status + ')',
                        html: '<pre class="gp-code-block" style="text-align:left;max-height:360px;overflow:auto;">' + escapeHtml(preview) + '</pre>',
                        width: 720
                    });
                })
                .catch(function (err) {
                    $btn.prop('disabled', false).html(orig);
                    errorFlash(err.message);
                });
        });
    });
})(window, jQuery);
