import { Controller, Post, Body } from '@nestjs/common';
import { PostSihotWebhookUseCase } from './post-sihot-webhook.use-case';

/**
 * Replace to sihot/webhook
 */

@Controller()
export class PostSihotWebhookController {
  constructor(
    private readonly postSihotWebhookUseCase: PostSihotWebhookUseCase,
  ) {}

  @Post('notifications')
  async sihotWebhook(@Body() postSihotWebhookDto: string): Promise<any> {
    return this.postSihotWebhookUseCase.execute(postSihotWebhookDto);
  }
}

/*
curl --location 'https://localhost:5000/notifications' \
--header 'Content-Type: application/xml' \
--data-raw '<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
    <SOAP-ENV:Body>
        <S_KEYCARD_CREATE_PUSH_V003Notification xmlns="PushNotificationsGlobal">
            <AUTOTASK>
                <TASK-OBJID>219301</TASK-OBJID>
                <PERSON>
                    <hotel>1</hotel>
                    <PCIID>14809</PCIID>
                    <PERSON-OBJID>14809</PERSON-OBJID>
                    <salutation>1</salutation>
                    <title/>
                    <name1>Barreto Tejada</name1>
                    <name2>Daniel</name2>
                    <vip/>
                    <guesttype>1A</guesttype>
                    <guestaccountno>0</guestaccountno>
                    <marketsegment>CI</marketsegment>
                    <datefrom>2025-04-12</datefrom>
                    <arrivaltime/>
                    <dateto>2025-04-14</dateto>
                    <departuretime/>
                    <staydatefrom>2025-04-12</staydatefrom>
                    <staydateto>2025-04-14</staydateto>
                    <sharedroom>0</sharedroom>
                    <email1>daniel.barreto@omnitecsystems.com</email1>
                    <mobile1/>
                    <RESERVATION>
                        <RESERVATION-OBJID>8232</RESERVATION-OBJID>
                        <RESERVATION-CENTRALID>0</RESERVATION-CENTRALID>
                    </RESERVATION>
                </PERSON>
                <ROOMDETAILS>
                    <room>0202</room>
                    <roomtype>ROOM</roomtype>
                    <doorlockid/>
                    <category>CS</category>
                    <roomlocation>NB</roomlocation>
                    <paytv>1</paytv>
                    <ROOMEXTENSIONS/>
                    <BEDSINROOM/>
                    <ROOMSINSUITE/>
                </ROOMDETAILS>
                <KEYCARD>
                    <function>2</function>
                    <arrivaldate/>
                    <departuredate/>
                    <arrivaltime/>
                    <departuretime/>
                    <checkoutimmediately>1</checkoutimmediately>
                    <numberliteral>1</numberliteral>
                    <cardnumber/>
                    <codingstation/>
                    <ADDITIONAL-TEXTS/>
                    <ADDITIONAL-OPTIONS>
                        <ADDITIONAL-OPTION>
                            <text>Encoder</text>
                            <KEY>2</KEY>
                        </ADDITIONAL-OPTION>
                    </ADDITIONAL-OPTIONS>
                    <ACCESS-POINTS>
                        <ACCESS-POINT>
                            <text>Garage</text>
                            <status>0</status>
                        </ACCESS-POINT>
                        <ACCESS-POINT>
                            <text>Wellness</text>
                            <status>0</status>
                        </ACCESS-POINT>
                    </ACCESS-POINTS>
                </KEYCARD>
            </AUTOTASK>
        </S_KEYCARD_CREATE_PUSH_V003Notification>
    </SOAP-ENV:Body>
</SOAP-ENV:Envelope>'
*/