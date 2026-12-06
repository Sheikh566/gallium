import { installWebGL } from './gl';
import { listboxSuite } from './listbox.suite';

installWebGL(true);
listboxSuite('webgl');
