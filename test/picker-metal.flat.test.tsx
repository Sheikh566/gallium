import { installWebGL } from './gl';
import { pickerMetalSuite } from './picker-metal.suite';

installWebGL(false);
pickerMetalSuite('flat');
