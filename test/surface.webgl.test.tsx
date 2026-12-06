import { installWebGL } from './gl';
import { surfaceSuite } from './surface.suite';

installWebGL(true);
surfaceSuite('webgl');
