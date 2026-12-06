import { installWebGL } from './gl';
import { disclosureSuite } from './disclosure.suite';

installWebGL(false);
disclosureSuite('flat');
