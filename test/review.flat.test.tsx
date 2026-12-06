import { installWebGL } from './gl';
import { reviewSuite } from './review.suite';

installWebGL(false);
reviewSuite('flat');
