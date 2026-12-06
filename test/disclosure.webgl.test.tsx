import { installWebGL } from './gl';
import { disclosureSuite } from './disclosure.suite';

installWebGL(true);
disclosureSuite('webgl');
