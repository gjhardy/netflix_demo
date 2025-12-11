import { LightningElement } from 'lwc';

export default class NetflixAdsHero extends LightningElement {

    get inquiryOptions() {
        return [
            { label: 'Support', value: 'Support' },
            { label: 'Ad Campaign', value: 'Ad Campaign' },
            { label: 'Sponsorship Opportunity', value: 'Sponsorship Opportunity' },
            { label: 'General Netflix Advertising Platform', value: 'General Netflix Advertising Platform' },
            { label: 'Other', value: 'Other' },
        ];
    }
}