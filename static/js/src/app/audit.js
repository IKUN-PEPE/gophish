/**
 * Gophish Enterprise Audit Log Viewer
 */
(function (window, $) {
    'use strict';

    var t = function (k) {
        return window.i18n ? window.i18n.t(k) : k;
    };

    var actionBadgeClass = {
        login_success: 'label-success',
        login_failed: 'label-danger',
        logout: 'label-default',
        password_changed: 'label-info',
        password_reset: 'label-info',
        api_key_reset: 'label-warning',
        campaign_created: 'label-primary',
        campaign_completed: 'label-success',
        campaign_deleted: 'label-danger',
        user_created: 'label-primary',
        user_updated: 'label-info',
        user_deleted: 'label-danger',
        user_impersonated: 'label-warning'
    };

    function buildQueryString(extra) {
        var params = [];
        var action = $('#auditActionFilter').val();
        var username = $.trim($('#auditUserFilter').val());
        if (action) params.push('action=' + encodeURIComponent(action));
        if (username) params.push('username=' + encodeURIComponent(username));
        params.push('limit=300');
        if (extra) params.push(extra);
        return params.join('&');
    }

    function loadAuditLogs() {
        $('#loading').show();
        $('#auditTable').hide();
        $('#emptyMessage').hide();

        api.audit.get(buildQueryString())
            .success(function (res) {
                $('#loading').hide();
                var items = (res && res.items) ? res.items : [];
                var total = (res && typeof res.total === 'number') ? res.total : items.length;

                var authCount = 0;
                var campaignCount = 0;
                var adminCount = 0;
                items.forEach(function (it) {
                    if (it.action.indexOf('login') === 0 || it.action === 'logout') authCount++;
                    else if (it.action.indexOf('campaign_') === 0) campaignCount++;
                    else adminCount++;
                });

                $('#audit-total').text(total);
                $('#audit-auth').text(authCount);
                $('#audit-campaign').text(campaignCount);
                $('#audit-admin').text(adminCount);

                if (items.length === 0) {
                    $('#emptyMessage').show();
                    return;
                }

                $('#auditTable').show();
                var table = $('#auditTable').DataTable({
                    destroy: true,
                    order: [[0, 'desc']],
                    pageLength: 25
                });
                table.clear();
                var rows = items.map(function (it) {
                    var badge = actionBadgeClass[it.action] || 'label-default';
                    var resText = it.resource ? (escapeHtml(it.resource) + (it.resource_id ? ' #' + escapeHtml(it.resource_id) : '')) : '-';
                    return [
                        moment(it.created_at).format('YYYY-MM-DD HH:mm:ss'),
                        '<strong>' + escapeHtml(it.username || '-') + '</strong>',
                        '<span class="label ' + badge + '">' + escapeHtml(t(it.action)) + '</span>',
                        '<span class="gp-mono">' + resText + '</span>',
                        '<span class="gp-mono">' + escapeHtml(it.ip_address || '-') + '</span>',
                        escapeHtml(it.details || '-')
                    ];
                });
                table.rows.add(rows).draw();
            })
            .error(function () {
                $('#loading').hide();
                errorFlash(t('Error fetching audit logs'));
            });
    }

    function exportAuditCSV() {
        var url = '/api/audit/?' + buildQueryString('format=csv');
        fetch(url, {
            headers: { 'Authorization': 'Bearer ' + user.api_key }
        })
            .then(function (resp) {
                if (!resp.ok) throw new Error('HTTP ' + resp.status);
                return resp.blob();
            })
            .then(function (blob) {
                var dlUrl = window.URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = dlUrl;
                a.download = 'gophish-audit-' + moment().format('YYYYMMDD-HHmmss') + '.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(dlUrl);
            })
            .catch(function (err) {
                errorFlash(t('Error exporting audit logs') + ': ' + err.message);
            });
    }

    $(document).ready(function () {
        $('#auditFilterBtn').on('click', loadAuditLogs);
        $('#auditRefreshBtn').on('click', loadAuditLogs);
        $('#auditExportCsvBtn').on('click', exportAuditCSV);
        $('#auditActionFilter').on('change', loadAuditLogs);
        $('#auditUserFilter').on('keypress', function (e) {
            if (e.which === 13) loadAuditLogs();
        });
        loadAuditLogs();
    });
})(window, jQuery);
