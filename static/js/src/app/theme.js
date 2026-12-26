/**
 * Gophish Enterprise Theme Controller
 * Supports System preference, Commercial Light, and Pro Dark modes
 * with synchronized Highcharts theming and zero FOUC.
 */
(function (window, document) {
    'use strict';

    var STORAGE_KEY = 'gophish_theme';
    var mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function resolveTheme(pref) {
        if (pref === 'dark' || pref === 'light') {
            return pref;
        }
        return (mediaQuery && mediaQuery.matches) ? 'dark' : 'light';
    }

    function applyHighchartsTheme(effective) {
        if (typeof window.Highcharts === 'undefined') {
            return;
        }
        var isDark = effective === 'dark';
        var bg = isDark ? '#1F1F1F' : '#FFFFFF';
        var textPrimary = isDark ? '#F4F4F5' : '#18181B';
        var textMuted = isDark ? '#A1A1AA' : '#52525B';
        var grid = isDark ? '#313131' : '#E4E4E7';
        var tooltipBg = isDark ? '#272727' : '#18181B';

        window.Highcharts.setOptions({
            chart: {
                backgroundColor: bg,
                style: {
                    fontFamily: '"Manrope", "Geist", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
                }
            },
            title: {
                style: { color: textPrimary, fontWeight: '600', fontSize: '15px' }
            },
            subtitle: {
                style: { color: textMuted }
            },
            xAxis: {
                gridLineColor: grid,
                lineColor: grid,
                tickColor: grid,
                labels: { style: { color: textMuted } },
                title: { style: { color: textMuted } }
            },
            yAxis: {
                gridLineColor: grid,
                lineColor: grid,
                tickColor: grid,
                labels: { style: { color: textMuted } },
                title: { style: { color: textMuted } }
            },
            legend: {
                itemStyle: { color: textPrimary },
                itemHoverStyle: { color: isDark ? '#60A5FA' : '#2563EB' }
            },
            tooltip: {
                backgroundColor: tooltipBg,
                borderColor: grid,
                style: { color: '#F4F4F5' }
            }
        });
    }

    function syncUI(pref) {
        if (typeof window.jQuery === 'undefined') {
            return;
        }
        var $ = window.jQuery;
        $('.gp-theme-option').each(function () {
            var val = $(this).attr('data-theme-val');
            $(this).parent('li').toggleClass('active', val === pref);
        });
        var $select = $('#theme_select');
        if ($select.length) {
            $select.val(pref);
        }
    }

    var gpTheme = {
        getPreference: function () {
            var stored = localStorage.getItem(STORAGE_KEY);
            if (stored === 'light' || stored === 'dark' || stored === 'system') {
                return stored;
            }
            return 'system';
        },

        getEffective: function () {
            return resolveTheme(this.getPreference());
        },

        apply: function () {
            var pref = this.getPreference();
            var effective = resolveTheme(pref);
            document.documentElement.setAttribute('data-theme', effective);
            document.documentElement.setAttribute('data-theme-pref', pref);
            applyHighchartsTheme(effective);
            syncUI(pref);
        },

        set: function (pref) {
            if (pref !== 'light' && pref !== 'dark' && pref !== 'system') {
                pref = 'system';
            }
            localStorage.setItem(STORAGE_KEY, pref);
            this.apply();
            // Reflow charts cleanly if Highcharts graphs are already rendered
            if (typeof window.Highcharts !== 'undefined' && Array.isArray(window.Highcharts.charts)) {
                var effective = resolveTheme(pref);
                var isDark = effective === 'dark';
                var bg = isDark ? '#1F1F1F' : '#FFFFFF';
                var textPrimary = isDark ? '#F4F4F5' : '#18181B';
                var textMuted = isDark ? '#A1A1AA' : '#52525B';
                var grid = isDark ? '#313131' : '#E4E4E7';
                window.Highcharts.charts.forEach(function (ch) {
                    if (!ch) return;
                    ch.update({
                        chart: { backgroundColor: bg },
                        title: { style: { color: textPrimary } },
                        xAxis: { gridLineColor: grid, lineColor: grid, labels: { style: { color: textMuted } } },
                        yAxis: { gridLineColor: grid, lineColor: grid, labels: { style: { color: textMuted } } }
                    }, true);
                });
            }
        }
    };

    if (mediaQuery && mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', function () {
            if (gpTheme.getPreference() === 'system') {
                gpTheme.apply();
            }
        });
    }

    gpTheme.apply();
    window.gpTheme = gpTheme;

    if (typeof window.jQuery !== 'undefined') {
        window.jQuery(document).ready(function ($) {
            gpTheme.apply();
            $(document).on('click', '.gp-theme-option', function (e) {
                e.preventDefault();
                gpTheme.set($(this).attr('data-theme-val'));
            });
            $(document).on('change', '#theme_select', function () {
                gpTheme.set($(this).val());
            });
            // Mobile sidebar toggle
            $('.navbar-toggle').on('click', function () {
                $('.sidebar').toggleClass('gp-sidebar-open');
            });
        });
    }
})(window, document);
