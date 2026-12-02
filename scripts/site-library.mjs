import { caseCatalog, registerDetectiveRooms } from '../knowledge-detective/dist-server/server/app.js';

export function mountSiteLibrary({ app, io, http }) {
  app.get('/detective/api/cases', (_req, res) => res.json(caseCatalog('/detective')));
  http.once('close', registerDetectiveRooms(io.of('/detective')));

  app.get(/^\/courses$/, (_req, res) => res.redirect(308, '/courses/'));
  app.use('/courses', async (req, res) => {
    const { handleCourseRequest } = await import('../course-studio/server.mjs');
    await handleCourseRequest(req, res);
  });
}
