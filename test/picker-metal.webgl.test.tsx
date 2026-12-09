import { installWebGL } from './gl';
import { pickerMetalSuite } from './picker-metal.suite';

installWebGL(true);
pickerMetalSuite('webgl');
