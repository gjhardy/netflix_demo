import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import ACCOUNT_ID_FIELD from '@salesforce/schema/Opportunity.AccountId';
import OPPORTUNITY_NAME_FIELD from '@salesforce/schema/Opportunity.Name';

const FIELDS = [ACCOUNT_ID_FIELD, OPPORTUNITY_NAME_FIELD];

const MOCK_HEALTH = {
    default: {
        healthScore: 82,
        trend: 'Improving',
        potentialToBuy: 'High',
        upsellPotential: 'Medium',
        openCases: 2,
        escalatedCases: 0,
        marketingEngagement: {
            engagedContacts: 3,
            interactions: [
                '2 contacts clicked the Q4 pricing update',
                '1 contact attended the Security & Trust webinar',
                'Followed product tour email 4 days ago'
            ],
            lastTouch: '3 days ago'
        },
        productAdoption: 76,
        nps: 42,
        csat: 4.6,
        renewalRisk: 'Low',
        expansionSignals: ['Evaluating Enterprise plan', 'Requested AI add-on pricing'],
        nextBestActions: [
            'Schedule roadmap review with buying committee',
            'Share 6-month ROI one-pager',
            'Pair CSM + AE for QBR on renewal timeline'
        ]
    },
    '001000000000001AAA': {
        healthScore: 64,
        trend: 'Steady',
        potentialToBuy: 'Medium',
        upsellPotential: 'Low',
        openCases: 4,
        escalatedCases: 1,
        marketingEngagement: {
            engagedContacts: 2,
            interactions: [
                'Clicked product comparison email last week',
                'Replied to nurture sequence asking for SSO details'
            ],
            lastTouch: '6 days ago'
        },
        productAdoption: 58,
        nps: 15,
        csat: 3.9,
        renewalRisk: 'Medium',
        expansionSignals: ['Interested in Professional tier once SSO is validated'],
        nextBestActions: [
            'Provide SSO implementation checklist',
            'Invite to customer reference call',
            'Confirm target go-live milestones'
        ]
    }
};

export default class AccountHealthPanel extends LightningElement {
    @api recordId;

    opportunityName;
    accountId;
    error;

    healthData = MOCK_HEALTH.default;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    wiredOpportunity({ error, data }) {
        if (data) {
            this.accountId = getFieldValue(data, ACCOUNT_ID_FIELD);
            this.opportunityName = getFieldValue(data, OPPORTUNITY_NAME_FIELD);
            this.healthData = this.resolveHealthData(this.accountId);
            this.error = undefined;
        } else if (error) {
            this.error = error;
        }
    }

    resolveHealthData(accountId) {
        if (accountId && MOCK_HEALTH[accountId]) {
            return MOCK_HEALTH[accountId];
        }

        return {
            ...MOCK_HEALTH.default,
            expansionSignals: MOCK_HEALTH.default.expansionSignals,
            nextBestActions: MOCK_HEALTH.default.nextBestActions
        };
    }

    get healthScoreClass() {
        return this.statusClassForScore(this.healthData.healthScore);
    }

    get healthBarStyle() {
        const score = this.healthData.healthScore || 0;
        return `width:${Math.min(score, 100)}%`;
    }

    get potentialClass() {
        return this.statusClassForSignal(this.healthData.potentialToBuy);
    }

    get upsellClass() {
        return this.statusClassForSignal(this.healthData.upsellPotential);
    }

    get openCasesClass() {
        return this.statusClassForCaseCount(this.healthData.openCases);
    }

    get escalatedCasesClass() {
        return this.statusClassForCaseCount(this.healthData.escalatedCases);
    }

    get adoptionClass() {
        return this.statusClassForScore(this.healthData.productAdoption);
    }

    get npsClass() {
        return this.statusClassForScore(this.healthData.nps);
    }

    get csatClass() {
        const score = (this.healthData.csat || 0) * 20;
        return this.statusClassForScore(score);
    }

    get renewalClass() {
        return this.statusClassForSignal(this.healthData.renewalRisk);
    }

    get marketingInteractions() {
        return this.healthData.marketingEngagement?.interactions || [];
    }

    get lastTouch() {
        return this.healthData.marketingEngagement?.lastTouch || 'No recent touchpoints';
    }

    get expansionSignals() {
        return this.healthData.expansionSignals || [];
    }

    get nextActions() {
        return this.healthData.nextBestActions || [];
    }

    get trendIcon() {
        if (!this.healthData.trend) {
            return 'utility:dash';
        }
        if (this.healthData.trend.toLowerCase() === 'improving') {
            return 'utility:arrowup';
        }
        if (this.healthData.trend.toLowerCase() === 'declining') {
            return 'utility:arrowdown';
        }
        return 'utility:arrowright';
    }

    get trendClass() {
        if (!this.healthData.trend) {
            return 'status-neutral';
        }
        const trend = this.healthData.trend.toLowerCase();
        if (trend === 'improving') {
            return 'status-good';
        }
        if (trend === 'declining') {
            return 'status-risk';
        }
        return 'status-caution';
    }

    get accountLabel() {
        return this.accountId || 'No linked account';
    }

    get engagedContactsLabel() {
        const engaged = this.healthData.marketingEngagement?.engagedContacts;
        if (!engaged && engaged !== 0) {
            return 'No recent engagement';
        }
        return `${engaged} contact${engaged === 1 ? '' : 's'} engaged`;
    }

    statusClassForScore(score) {
        if (score >= 80) {
            return 'status-good';
        }
        if (score >= 60) {
            return 'status-caution';
        }
        return 'status-risk';
    }

    statusClassForSignal(signal) {
        if (!signal) {
            return 'status-neutral';
        }
        const normalized = signal.toLowerCase();
        if (normalized === 'high' || normalized.includes('high')) {
            return 'status-good';
        }
        if (normalized.includes('low') && normalized.includes('risk')) {
            return 'status-good';
        }
        if (normalized === 'medium' || normalized === 'medium risk' || normalized === 'steady' || normalized.includes('medium')) {
            return 'status-caution';
        }
        if (normalized === 'low') {
            return 'status-risk';
        }
        return 'status-risk';
    }

    statusClassForCaseCount(count) {
        if (count === undefined || count === null) {
            return 'status-neutral';
        }
        if (count <= 1) {
            return 'status-good';
        }
        if (count <= 3) {
            return 'status-caution';
        }
        return 'status-risk';
    }
}
