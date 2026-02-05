import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PolymarketClobApi implements ICredentialType {
	name = 'polymarketClobApi';

	displayName = 'Polymarket CLOB API';

	testedBy = ['polymarketClob'];

	icon: Icon = { light: 'file:../icons/polymarket.svg', dark: 'file:../icons/polymarket.dark.svg' };

	documentationUrl = 'https://docs.polymarket.com/developers/CLOB/introduction';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
			required: true,
			typeOptions: { password: true },
			description: 'API key for L2 authentication',
		},
		{
			displayName: 'API Secret',
			name: 'apiSecret',
			type: 'string',
			default: '',
			required: true,
			typeOptions: { password: true },
			description: 'API secret for HMAC signature',
		},
		{
			displayName: 'API Passphrase',
			name: 'apiPassphrase',
			type: 'string',
			default: '',
			required: true,
			typeOptions: { password: true },
			description: 'API passphrase for L2 authentication',
		},
		{
			displayName: 'Signer Address',
			name: 'address',
			type: 'string',
			default: '',
			required: true,
			description: 'Polygon signer address for L2 authentication headers',
		},
		{
			displayName: 'Test Token ID',
			name: 'testTokenId',
			type: 'string',
			default: '1',
			description: 'Token ID used for credential testing',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				POLY_API_KEY: '={{$credentials.apiKey}}',
				POLY_PASSPHRASE: '={{$credentials.apiPassphrase}}',
				POLY_ADDRESS: '={{$credentials.address}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://clob.polymarket.com',
			url: '/midpoint',
			method: 'GET',
			qs: {
				token_id: '={{$credentials.testTokenId}}',
			},
		},
	};
}
