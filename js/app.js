import * as state from './core/state.js';
import * as events from './core/events.js';
import * as plugin from './core/plugin.js';
import * as router from './core/router.js';

import * as reader from './plugins/reader.js';
import * as theme from './plugins/theme.js';
import * as audio from './plugins/audio.js';
import * as streaks from './plugins/streaks.js';
import * as catchup from './plugins/catchup.js';
import * as reminders from './plugins/reminders.js';
import * as install from './plugins/install.js';
import * as liturgical from './plugins/liturgical.js';
import * as reftagger from './plugins/reftagger.js';
import * as settings from './plugins/settings.js';

import * as traditional from './modes/traditional.js';
import * as contemporary from './modes/contemporary.js';
import * as lite from './modes/lite.js';
import * as joseph from './modes/joseph.js';

plugin.register(traditional);
plugin.register(contemporary);
plugin.register(lite);
plugin.register(joseph);

plugin.register(theme);
plugin.register(reader);
plugin.register(audio);
plugin.register(streaks);
plugin.register(catchup);
plugin.register(reminders);
plugin.register(install);
plugin.register(liturgical);
plugin.register(reftagger);
plugin.register(settings);

await plugin.init(state, events);
router.init();
