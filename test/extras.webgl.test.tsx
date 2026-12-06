import { installWebGL } from './gl';
import { extrasSuite } from './extras.suite';

installWebGL(true);
extrasSuite('webgl');
