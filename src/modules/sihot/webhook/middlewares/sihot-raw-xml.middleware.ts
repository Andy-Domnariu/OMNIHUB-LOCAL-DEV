import * as bodyParser from 'body-parser';

export const rawXmlMiddleware = bodyParser.text({
  type: ['application/xml', 'text/xml', '*/*'],
});
