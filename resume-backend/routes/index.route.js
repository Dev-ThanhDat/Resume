const authRoute = require('./auth.route');
const userRoute = require('./user.route');
const categoryRoute = require('./category.route');
const levelRoute = require('./level.route');
const favoriteTemplateRoute = require('./favoriteTemplate.route');
const pointRoute = require('./point.route');
const templateRoute = require('./template.route');
const feedbackRoute = require('./feedback.route');
const paymentRoute = require('./payment.route');
const resumeRoute = require('./resume.route');

const initRoutes = (app) => {
  app.use('/api/auth', authRoute);
  app.use('/api/user', userRoute);
  app.use('/api/category', categoryRoute);
  app.use('/api/level', levelRoute);
  app.use('/api/favorite', favoriteTemplateRoute);
  app.use('/api/point', pointRoute);
  app.use('/api/template', templateRoute);
  app.use('/api/feedback', feedbackRoute);
  app.use('/api/payment', paymentRoute);
  app.use('/api/resume', resumeRoute);
};

module.exports = initRoutes;
