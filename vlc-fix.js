/*!
 * Lampa VLC Fix
 * Adds a choice before an external player starts on Android TV:
 *   - "System chooser"  -> the normal Lampa behaviour (watch progress is kept)
 *   - "VLC (fixed launch)" -> starts VLC in its own task so it does not close at once
 * https://github.com/ekutiaEdu/lampa-vlc-fix
 */
(function () {
    'use strict';

    if (window.__lampaVlcFix) return;
    if (typeof AndroidJS === 'undefined' || typeof AndroidJS.openPlayer !== 'function') return;
    window.__lampaVlcFix = true;

    var VLC_PACKAGE = 'org.videolan.vlc';
    var NEW_TASK = '0x10000000';

    // Texts follow the Lampa interface language (Settings -> Interface). English is the fallback.
    var TEXTS = {
        en: {
            title: 'External player',
            system: 'System player chooser',
            system_d: 'Default behaviour, watch progress is kept',
            vlc: 'VLC (fixed launch)',
            vlc_d: 'Use when VLC closes at once. Watch progress is not saved in Lampa'
        },
        ru: {
            title: 'Внешний плеер',
            system: 'Системный выбор плеера',
            system_d: 'Как обычно, прогресс просмотра сохраняется',
            vlc: 'VLC (исправленный запуск)',
            vlc_d: 'Если VLC сразу закрывается. Прогресс в Lampa не сохраняется'
        },
        uk: {
            title: 'Зовнішній плеєр',
            system: 'Системний вибір плеєра',
            system_d: 'Як зазвичай, прогрес перегляду зберігається',
            vlc: 'VLC (виправлений запуск)',
            vlc_d: 'Якщо VLC одразу закривається. Прогрес у Lampa не зберігається'
        },
        be: {
            title: 'Знешні плэер',
            system: 'Сістэмны выбар плэера',
            system_d: 'Як звычайна, прагрэс прагляду захоўваецца',
            vlc: 'VLC (выпраўлены запуск)',
            vlc_d: 'Калі VLC адразу закрываецца. Прагрэс у Lampa не захоўваецца'
        }
    };

    function t(key) {
        var code = String(Lampa.Storage.get('language', 'en'));
        return (TEXTS[code] || TEXTS.en)[key];
    }

    var original = AndroidJS;
    var wrapper = {};

    function copyMembers(obj) {
        var names = Object.keys(obj).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(obj) || {}));
        names.forEach(function (name) {
            if (name === 'constructor' || wrapper.hasOwnProperty(name)) return;
            try {
                var value = original[name];
                wrapper[name] = typeof value === 'function' ? function () { return original[name].apply(original, arguments); } : value;
            } catch (e) {}
        });
    }

    function vlcIntent(link, json) {
        var title = '';
        try { title = (JSON.parse(json) || {}).title || ''; } catch (e) {}
        return 'intent://' + link.replace(/^https?:\/\//, '') +
            '#Intent;scheme=' + (/^https:/.test(link) ? 'https' : 'http') +
            ';action=android.intent.action.VIEW;type=video/*;package=' + VLC_PACKAGE +
            ';launchFlags=' + NEW_TASK + ';S.title=' + encodeURIComponent(title) + ';end';
    }

    function ask(link, json) {
        var controller = Lampa.Controller.enabled().name;
        Lampa.Select.show({
            title: t('title'),
            items: [
                { title: t('system'), subtitle: t('system_d'), system: true },
                { title: t('vlc'), subtitle: t('vlc_d'), vlc: true }
            ],
            onBack: function () {
                Lampa.Controller.toggle(controller);
            },
            onSelect: function (item) {
                Lampa.Controller.toggle(controller);
                if (item.vlc) window.location.href = vlcIntent(link, json);
                else original.openPlayer(link, json);
            }
        });
    }

    copyMembers(original);

    wrapper.openPlayer = function (link, json) {
        if (/^https?:\/\//.test(link || '')) {
            try { return ask(link, json); } catch (e) {}
        }
        return original.openPlayer(link, json);
    };

    window.AndroidJS = wrapper;
})();
