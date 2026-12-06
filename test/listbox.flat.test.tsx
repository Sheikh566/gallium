import { installWebGL } from './gl';
import { listboxSuite } from './listbox.suite';

installWebGL(false);
listboxSuite('flat');
