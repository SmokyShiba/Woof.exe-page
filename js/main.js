(function() {
    var $ = function(s) {
            return document.querySelector(s)
        },
        $$ = function(s) {
            return Array.prototype.slice.call(document.querySelectorAll(s))
        };
    var root = document.documentElement,
        tb = $('#themeBtn'),
        pet = $('.side img');
    var KEY = 'shiba-theme-manual',
        manual = null;
    try {
        manual = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {}

    function isDark() {
        return root.getAttribute('data-theme') === 'dark';
    }

    function coat() {
        return isDark() ? 'black' : 'red';
    }

    function nextSwitch() {
        var d = new Date(),
            h = d.getHours();
        if (h >= 18) d.setDate(d.getDate() + 1);
        d.setHours(h >= 6 && h < 18 ? 18 : 6, 0, 0, 0);
        return d.getTime();
    }

    function show(theme) {
        root.setAttribute('data-theme', theme);
        if (tb) tb.textContent = isDark() ? '白天模式' : '夜晚模式';
        if (pet) {
            pet.src = 'images/shiba-' + coat() + '-front.png';
            pet.alt = (isDark() ? '黑柴' : '赤柴') + '正面像素圖';
        }
    }

    function auto() {
        if (manual && Date.now() >= manual.until) manual = null;
        var h = new Date().getHours(),
            want = manual ? manual.theme : (h >= 18 || h < 6 ? 'dark' : 'light');
        if (root.getAttribute('data-theme') !== want) show(want);
    }
    auto();
    setInterval(auto, 30000);
    document.addEventListener('visibilitychange', auto);
    if (tb) tb.addEventListener('click', function() {
        manual = {
            theme: isDark() ? 'light' : 'dark',
            until: nextSwitch()
        };
        try {
            localStorage.setItem(KEY, JSON.stringify(manual));
        } catch (e) {}
        show(manual.theme);
    });
    var top = $('#topBtn');
    if (top) {
        window.addEventListener('scroll', function() {
            top.hidden = window.scrollY < 300;
        });
        top.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    function bark(c) {
        var b = document.createElement('span');
        b.className = 'bubble';
        b.textContent = c.getAttribute('data-bark') || '汪！';
        c.appendChild(b);
        setTimeout(function() {
            b.remove();
        }, 1400);
    }
    $$('.shiba-card').forEach(function(c) {
        c.addEventListener('click', function() {
            bark(c);
        });
        c.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                bark(c);
            }
        });
    });
    var spin = null;
    var turns = [
        ['front', ''],
        ['side', ''],
        ['back', ''],
        ['side', 'scaleX(-1)']
    ];
    if (pet)['red', 'black'].forEach(function(c) {
        turns.forEach(function(f) {
            new Image().src = 'images/shiba-' + c + '-' + f[0] + '.png';
        });
    });

    function calmDown() {
        clearInterval(spin);
        spin = null;
        pet.src = 'images/shiba-' + coat() + '-front.png';
        pet.style.transform = '';
        pet.classList.remove('happy');
    }

    function party() {
        if (spin) return;
        calmDown();
        var box = pet.parentNode;
        box.setAttribute('data-bark', '汪汪！最喜歡你了');
        bark(box);
        if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
        var k = 0;
        spin = setInterval(function() {
            k++;
            if (k >= 12) {
                calmDown();
                pet.classList.add('happy');
                return;
            }
            var f = turns[k % 4];
            pet.src = 'images/shiba-' + coat() + '-' + f[0] + '.png';
            pet.style.transform = f[1];
        }, 140);
    }
    var n = 0,
        pat = $('#pat'),
        msg = $('#patMsg'),
        hs = $('#hearts');
    if (pat) {
        var hearts = [];
        for (var i = 0; i < 10; i++) {
            var h = document.createElement('span');
            h.className = 'h';
            hs.appendChild(h);
            hearts.push(h);
        }
        var draw = function() {
            hearts.forEach(function(h, i) {
                h.classList.toggle('on', i < n);
            });
            msg.textContent = n >= 10 ? 'MAX！柴柴開心到轉圈圈' : '好感度 ' + n + '/10';
        };
        pat.addEventListener('click', function() {
            if (n < 10) n++;
            draw();
            if (n === 10) {
                party();
                pat.classList.add('happy');
                setTimeout(function() {
                    pat.classList.remove('happy');
                }, 1600);
            }
        });
        $('#patReset').addEventListener('click', function() {
            n = 0;
            draw();
            calmDown();
        });
    }
    $$('.tab').forEach(function(b) {
        b.addEventListener('click', function() {
            $$('.tab').forEach(function(x) {
                x.setAttribute('aria-selected', 'false');
            });
            b.setAttribute('aria-selected', 'true');
            $$('.panel').forEach(function(p) {
                p.hidden = p.id !== b.getAttribute('data-tab');
            });
        });
    });
    $$('[data-toggle]').forEach(function(b) {
        b.addEventListener('click', function() {
            var el = document.getElementById(b.getAttribute('data-toggle'));
            el.hidden = !el.hidden;
            b.setAttribute('aria-expanded', String(!el.hidden));
        });
    });
    var lb = $('#langBtn');
    if (lb) {
        var en = false;
        lb.addEventListener('click', function() {
            en = !en;
            $$('.zh').forEach(function(e) {
                e.hidden = en;
            });
            $$('.en').forEach(function(e) {
                e.hidden = !en;
            });
            lb.textContent = en ? '切換成中文' : 'Switch to English';
        });
    }
    var P = 'images/shiba-',
        im = function(s, c) {
            return '<img class="pix ' + c + '" src="' + P + s + '.png" alt="">';
        };
    var FX = {
        pull: function(t) {
            return '<div class="pullbox"><div class="banner">' + t + '</div><span class="rope"></span><span class="dogw">' + im('red-side', 'dog') + '</span></div>';
        },
        butt: function(t) {
            return '<div class="buttbox">' + im('red-back', 'rear') + '<p>' + t + '</p></div>';
        },
        bow: function(t) {
            return '<div class="bowbox"><span class="bowtilt">' + im('black-side', '') + '</span><p>' + t + '</p></div>';
        }
    };
    var els = $$('.fx');
    els.forEach(function(el) {
        el.innerHTML = FX[el.getAttribute('data-fx')](el.getAttribute('data-text'));
    });

    function sync() {
        els.forEach(function(el) {
            var on = el.getBoundingClientRect().top < innerHeight * 0.8;
            if (on !== el._on) {
                el._on = on;
                el.classList.toggle('in', on);
                el.classList.add('moving');
                clearTimeout(el._t);
                el._t = setTimeout(function() {
                    el.classList.remove('moving');
                }, 2400);
            }
        });
    }
    var last = window.scrollY,
        dt, tr = null,
        tw = null,
        timer;
    if (!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) && els.length) {
        tr = document.createElement('div');
        tr.id = 'track';
        tr.setAttribute('aria-hidden', 'true');
        tr.innerHTML = '<span class="dogt"><img class="pix" src="' + P + 'red-side.png" alt=""></span>';
        document.body.appendChild(tr);
        tw = tr.firstChild;
    }
    window.addEventListener('scroll', function() {
        sync();
        if (!tr) return;
        var y = window.scrollY,
            h = document.documentElement.scrollHeight - innerHeight,
            p = h > 0 ? y / h : 0;
        if (y !== last) {
            tw.style.transform = y > last ? 'scaleX(-1)' : 'none';
        }
        last = y;
        tw.style.left = (p * (innerWidth - 80)) + 'px';
        tr.classList.add('run');
        clearTimeout(timer);
        timer = setTimeout(function() {
            tr.classList.remove('run');
        }, 160);
    });
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    sync();
})();
