import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PolymarketGammaApi implements ICredentialType {
	name = 'polymarketGammaApi';

	displayName = 'Polymarket Gamma API';

	icon: Icon = { light: 'file:../icons/polymarket.svg', dark: 'file:../icons/polymarket.dark.svg' };

	documentationUrl = 'https://docs.polymarket.com/api-reference/gamma-status/gamma-api-health-check';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
			typeOptions: { password: true },
			description: 'Optional. Leave blank if the API does not require a key.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-KEY': '={{$credentials?.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://gamma-api.polymarket.com',
			url: '/status',
			method: 'GET',
		},
	};
}
