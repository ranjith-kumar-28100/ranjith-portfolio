// Hands /api/* on the public address to the ranjith-portfolio Worker, which has the AI, the limits and the email key.
export const onRequest=({request,env})=>env.API.fetch(request);
