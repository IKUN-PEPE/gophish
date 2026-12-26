function errorFlash(message) {
    var msg = window.i18n ? window.i18n.t(message) : message;
    $("#flashes").empty()
    $("#flashes").append("<div style=\"text-align:center\" class=\"alert alert-danger\">\
        <i class=\"fa fa-exclamation-circle\"></i> " + escapeHtml(msg) + "</div>")
}

function successFlash(message) {
    var msg = window.i18n ? window.i18n.t(message) : message;
    $("#flashes").empty()
    $("#flashes").append("<div style=\"text-align:center\" class=\"alert alert-success\">\
        <i class=\"fa fa-check-circle\"></i> " + escapeHtml(msg) + "</div>")
}

// Fade message after n seconds
function errorFlashFade(message, fade) {
    errorFlash(message)
    setTimeout(function () {
        $("#flashes").empty()
    }, fade * 1000);
}

// Fade message after n seconds
function successFlashFade(message, fade) {
    successFlash(message)
    setTimeout(function () {
        $("#flashes").empty()
    }, fade * 1000);
}

function modalError(message) {
    var msg = window.i18n ? window.i18n.t(message) : message;
    $("#modal\\.flashes").empty().append("<div style=\"text-align:center\" class=\"alert alert-danger\">\
        <i class=\"fa fa-exclamation-circle\"></i> " + escapeHtml(msg) + "</div>")
}

function query(endpoint, method, data) {
    var opts = {
        url: "/api" + endpoint,
        async: true,
        method: method,
        dataType: "json",
        contentType: "application/json",
        beforeSend: function (xhr) {
            if (typeof user !== "undefined" && user && user.api_key) {
                xhr.setRequestHeader('Authorization', 'Bearer ' + user.api_key);
            }
        }
    }
    if (method !== "GET" && method !== "HEAD" && data !== undefined) {
        opts.data = JSON.stringify(data)
    }
    return $.ajax(opts)
}

function escapeHtml(text) {
    if (text === null || text === undefined) {
        return ""
    }
    return $("<div/>").text(String(text)).html()
}
window.escapeHtml = escapeHtml

function unescapeHtml(html) {
    if (html === null || html === undefined) {
        return ""
    }
    return $("<div/>").html(String(html)).text()
}

var capitalize = function (string) {
    if (!string) return ""
    return string.charAt(0).toUpperCase() + string.slice(1);
}

/*
Define our API Endpoints
*/
var api = {
    campaigns: {
        get: function () {
            return query("/campaigns/", "GET")
        },
        post: function (data) {
            return query("/campaigns/", "POST", data)
        },
        summary: function () {
            return query("/campaigns/summary", "GET")
        }
    },
    campaignId: {
        get: function (id) {
            return query("/campaigns/" + id, "GET")
        },
        delete: function (id) {
            return query("/campaigns/" + id, "DELETE")
        },
        results: function (id) {
            return query("/campaigns/" + id + "/results", "GET")
        },
        complete: function (id) {
            return query("/campaigns/" + id + "/complete", "GET")
        },
        summary: function (id) {
            return query("/campaigns/" + id + "/summary", "GET")
        }
    },
    groups: {
        get: function () {
            return query("/groups/", "GET")
        },
        post: function (group) {
            return query("/groups/", "POST", group)
        },
        summary: function () {
            return query("/groups/summary", "GET")
        }
    },
    groupId: {
        get: function (id) {
            return query("/groups/" + id, "GET")
        },
        put: function (group) {
            return query("/groups/" + group.id, "PUT", group)
        },
        delete: function (id) {
            return query("/groups/" + id, "DELETE")
        }
    },
    templates: {
        get: function () {
            return query("/templates/", "GET")
        },
        post: function (template) {
            return query("/templates/", "POST", template)
        }
    },
    templateId: {
        get: function (id) {
            return query("/templates/" + id, "GET")
        },
        put: function (template) {
            return query("/templates/" + template.id, "PUT", template)
        },
        delete: function (id) {
            return query("/templates/" + id, "DELETE")
        }
    },
    pages: {
        get: function () {
            return query("/pages/", "GET")
        },
        post: function (page) {
            return query("/pages/", "POST", page)
        }
    },
    pageId: {
        get: function (id) {
            return query("/pages/" + id, "GET")
        },
        put: function (page) {
            return query("/pages/" + page.id, "PUT", page)
        },
        delete: function (id) {
            return query("/pages/" + id, "DELETE")
        }
    },
    SMTP: {
        get: function () {
            return query("/smtp/", "GET")
        },
        post: function (smtp) {
            return query("/smtp/", "POST", smtp)
        },
        test_connection: function (smtp) {
            return query("/smtp/test_connection", "POST", smtp)
        }
    },
    SMTPId: {
        get: function (id) {
            return query("/smtp/" + id, "GET")
        },
        put: function (smtp) {
            return query("/smtp/" + smtp.id, "PUT", smtp)
        },
        delete: function (id) {
            return query("/smtp/" + id, "DELETE")
        }
    },
    IMAP: {
        get: function () {
            return query("/imap/", "GET")
        },
        post: function (e) {
            return query("/imap/", "POST", e)
        },
        validate: function (e) {
            return query("/imap/validate", "POST", e)
        }
    },
    users: {
        get: function () {
            return query("/users/", "GET")
        },
        post: function (user) {
            return query("/users/", "POST", user)
        }
    },
    userId: {
        get: function (id) {
            return query("/users/" + id, "GET")
        },
        put: function (user) {
            return query("/users/" + user.id, "PUT", user)
        },
        delete: function (id) {
            return query("/users/" + id, "DELETE")
        }
    },
    webhooks: {
        get: function () {
            return query("/webhooks/", "GET")
        },
        post: function (webhook) {
            return query("/webhooks/", "POST", webhook)
        }
    },
    webhookId: {
        get: function (id) {
            return query("/webhooks/" + id, "GET")
        },
        put: function (webhook) {
            return query("/webhooks/" + webhook.id, "PUT", webhook)
        },
        delete: function (id) {
            return query("/webhooks/" + id, "DELETE")
        },
        ping: function (id) {
            return query("/webhooks/" + id + "/validate", "POST", {})
        }
    },
    audit: {
        get: function (qs) {
            return query("/audit/" + (qs ? "?" + qs : ""), "GET")
        }
    },
    system: {
        status: function () {
            return query("/system/status", "GET")
        }
    },
    openapi: {
        get: function () {
            return query("/openapi.json", "GET")
        }
    },
    import_email: function (req) {
        return query("/import/email", "POST", req)
    },
    clone_site: function (req) {
        return query("/import/site", "POST", req)
    },
    send_test_email: function (req) {
        return query("/util/send_test_email", "POST", req)
    },
    reset: function () {
        return query("/reset", "POST", {})
    }
}
window.api = api

// Register moment.js DataTables listeners & active sidebar highlighting
$(document).ready(function () {
    var path = location.pathname;
    $('.nav-sidebar li').each(function () {
        var $this = $(this);
        var href = $this.find("a").attr('href');
        if (!href || href.indexOf('http') === 0) {
            return;
        }
        if (href === path || (href !== '/' && path.indexOf(href + '/') === 0)) {
            $this.addClass('active');
        }
    })
    if ($.fn.dataTable && $.fn.dataTable.moment) {
        $.fn.dataTable.moment('MMMM Do YYYY, h:mm:ss a');
    }
    $('[data-toggle="tooltip"]').tooltip()
});
