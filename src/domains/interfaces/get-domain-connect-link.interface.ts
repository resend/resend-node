import type { Response } from '../../interfaces';

export type DomainConnectLinkPurpose = 'mail' | 'tracking';

export interface DomainConnectLink {
  purpose: DomainConnectLinkPurpose;
  url: string;
}

export type GetDomainConnectLinkResponseSuccess =
  | {
      object: 'connect_link';
      supported: false;
    }
  | {
      object: 'connect_link';
      supported: true;
      dns_provider: string;
      links: DomainConnectLink[];
    };

export type GetDomainConnectLinkResponse =
  Response<GetDomainConnectLinkResponseSuccess>;
