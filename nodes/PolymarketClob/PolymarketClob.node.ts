declare const require: (module: string) => {
	createHmac: (algorithm: string, secret: string) => {
		update: (data: string) => { digest: (encoding: 'base64') => string };
	};
};
const crypto = require('crypto');
import type {
	IExecuteFunctions,
	IDataObject,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://clob.polymarket.com';

const toOptionalString = (value: unknown): string | undefined => {
	if (value === undefined || value === null) return undefined;
	if (typeof value === 'string') return value.trim() || undefined;
	return String(value);
};

const parseJsonInput = (
	value: unknown,
	fieldName: string,
	node: IExecuteFunctions,
	itemIndex: number,
): unknown => {
	if (value === undefined || value === null || value === '') return undefined;
	if (typeof value === 'object') return value;
	if (typeof value === 'string') {
		try {
			return JSON.parse(value);
		} catch {
			throw new NodeOperationError(node.getNode(), `Invalid JSON in ${fieldName}`, {
				itemIndex,
			});
		}
	}
	return undefined;
};

const buildQueryString = (query: Record<string, string | number | boolean | undefined>) => {
	const entries = Object.entries(query).filter(([, value]) => value !== undefined && value !== '');
	if (!entries.length) return '';
	const pairs = entries.map(([key, value]) => {
		return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
	});
	return `?${pairs.join('&')}`;
};

const buildHmacSignature = (
	secret: string,
	timestamp: string,
	method: string,
	pathWithQuery: string,
	body?: string,
) => {
	const payload = `${timestamp}${method.toUpperCase()}${pathWithQuery}${body ?? ''}`;
	return crypto.createHmac('sha256', secret).update(payload).digest('base64');
};

export class PolymarketClob implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Polymarket CLOB',
		name: 'polymarketClob',
		icon: { light: 'file:../../icons/polymarket.svg', dark: 'file:../../icons/polymarket.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Trading operations for the Polymarket CLOB API',
		defaults: {
			name: 'Polymarket CLOB',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'polymarketClobApi',
				required: true,
				displayOptions: {
					show: {
						resource: ['order'],
					},
				},
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Market Data', value: 'marketData' },
					{ name: 'Order', value: 'order' },
					{ name: 'Websocket', value: 'websocket' },
				],
				default: 'marketData',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['marketData'],
					},
				},
				options: [
					{
						name: 'Get Market Price',
						value: 'getPrice',
						action: 'Get market price',
					},
					{
						name: 'Get Midpoint Price',
						value: 'getMidpoint',
						action: 'Get midpoint price',
					},
					{
						name: 'Get Order Book',
						value: 'getOrderBook',
						action: 'Get order book depth',
					},
				],
				default: 'getOrderBook',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['order'],
					},
				},
				options: [
					{
						name: 'Cancel All Orders',
						value: 'cancelAll',
						action: 'Cancel all orders',
					},
					{
						name: 'Cancel Market Orders',
						value: 'cancelMarketOrders',
						action: 'Cancel market orders',
					},
					{
						name: 'Cancel Order',
						value: 'cancelOrder',
						action: 'Cancel an order',
					},
					{
						name: 'Cancel Orders (Batch)',
						value: 'cancelOrders',
						action: 'Cancel orders',
					},
					{
						name: 'Create Order',
						value: 'createOrder',
						action: 'Create an order',
					},
					{
						name: 'Create Orders (Batch)',
						value: 'createOrders',
						action: 'Create orders',
					},
					{
						name: 'Get Active Orders',
						value: 'getActiveOrders',
						action: 'Get active orders',
					},
					{
						name: 'Get Order',
						value: 'getOrder',
						action: 'Get an order',
					},
				],
				default: 'createOrder',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['websocket'],
					},
				},
				options: [
					{
						name: 'Get Market Feed Config',
						value: 'marketFeedConfig',
						action: 'Get market feed config',
					},
				],
				default: 'marketFeedConfig',
			},
			{
				displayName: 'Token ID',
				name: 'tokenId',
				type: 'string',
				typeOptions: { password: true },
				default: '',
				required: true,
				description: 'CLOB token ID',
				displayOptions: {
					show: {
						resource: ['marketData'],
						operation: ['getPrice', 'getMidpoint', 'getOrderBook'],
					},
				},
			},
			{
				displayName: 'Side',
				name: 'side',
				type: 'options',
				options: [
					{ name: 'Buy', value: 'BUY' },
					{ name: 'Sell', value: 'SELL' },
				],
				default: 'BUY',
				displayOptions: {
					show: {
						resource: ['marketData'],
						operation: ['getPrice'],
					},
				},
			},
			{
				displayName: 'Order Hash',
				name: 'orderHash',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['getOrder'],
					},
				},
			},
			{
				displayName: 'Order ID',
				name: 'orderId',
				type: 'string',
				default: '',
				required: true,
				description: 'Order ID to cancel',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['cancelOrder'],
					},
				},
			},
			{
				displayName: 'Order IDs',
				name: 'orderIds',
				type: 'string',
				default: '',
				required: true,
				description: 'Comma-separated order IDs to cancel',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['cancelOrders'],
					},
				},
			},
			{
				displayName: 'Market',
				name: 'market',
				type: 'string',
				default: '',
				description: 'Market condition ID',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['getActiveOrders', 'cancelMarketOrders'],
					},
				},
			},
			{
				displayName: 'Asset ID',
				name: 'assetId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['getActiveOrders', 'cancelMarketOrders'],
					},
				},
			},
			{
				displayName: 'Order ID Filter',
				name: 'orderIdFilter',
				type: 'string',
				default: '',
				description: 'Filter active orders by ID',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['getActiveOrders'],
					},
				},
			},
			{
				displayName: 'Order Payload (Signed JSON)',
				name: 'orderPayload',
				type: 'string',
				default: '',
				required: true,
				description: 'Signed order JSON payload',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['createOrder'],
					},
				},
				typeOptions: {
					rows: 6,
				},
			},
			{
				displayName: 'Orders Payload (Signed JSON Array)',
				name: 'ordersPayload',
				type: 'string',
				default: '',
				required: true,
				description: 'Signed orders JSON array',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['createOrders'],
					},
				},
				typeOptions: {
					rows: 6,
				},
			},
			{
				displayName: 'Owner',
				name: 'owner',
				type: 'string',
				default: '',
				description: 'Owner API key (defaults to credential API key)',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['createOrder', 'createOrders'],
					},
				},
			},
			{
				displayName: 'Order Type',
				name: 'orderType',
				type: 'options',
				options: [
					{ name: 'Fill or Kill (FOK)', value: 'FOK' },
					{ name: 'Fill and Kill (FAK)', value: 'FAK' },
					{ name: 'Good Til Canceled (GTC)', value: 'GTC' },
					{ name: 'Good Til Date (GTD)', value: 'GTD' },
				],
				default: 'GTC',
				description: 'Order type for the submission',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['createOrder', 'createOrders'],
					},
				},
			},
			{
				displayName: 'Post Only',
				name: 'postOnly',
				type: 'boolean',
				default: false,
				description: 'Whether the order should only add liquidity',
				displayOptions: {
					show: {
						resource: ['order'],
						operation: ['createOrder', 'createOrders'],
					},
				},
			},
			{
				displayName: 'Signature Mode',
				name: 'signatureMode',
				type: 'options',
				options: [
					{ name: 'Auto (HMAC)', value: 'auto' },
					{ name: 'Manual', value: 'manual' },
				],
				default: 'auto',
				description: 'How to set POLY_SIGNATURE and POLY_TIMESTAMP headers',
				displayOptions: {
					show: {
						resource: ['order'],
					},
				},
			},
			{
				displayName: 'Manual Signature',
				name: 'manualSignature',
				type: 'string',
				default: '',
				description: 'POLY_SIGNATURE header value',
				displayOptions: {
					show: {
						resource: ['order'],
						signatureMode: ['manual'],
					},
				},
			},
			{
				displayName: 'Manual Timestamp',
				name: 'manualTimestamp',
				type: 'string',
				default: '',
				description: 'POLY_TIMESTAMP header value',
				displayOptions: {
					show: {
						resource: ['order'],
						signatureMode: ['manual'],
					},
				},
			},
			{
				displayName: 'Asset IDs',
				name: 'assetIds',
				type: 'string',
				default: '',
				description: 'Comma-separated asset IDs for the market feed',
				displayOptions: {
					show: {
						resource: ['websocket'],
						operation: ['marketFeedConfig'],
					},
				},
			},
		],
		usableAsTool: true,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const resource = this.getNodeParameter('resource', itemIndex) as string;
				const operation = this.getNodeParameter('operation', itemIndex) as string;

				if (resource === 'websocket') {
					const assetIdsRaw = this.getNodeParameter('assetIds', itemIndex, '') as string;
					const assetIds = assetIdsRaw
						.split(',')
						.map((value) => value.trim())
						.filter(Boolean);

					returnData.push({
						json: {
							url: 'wss://ws-subscriptions-clob.polymarket.com/ws/market',
							subscribe: {
								type: 'market',
								assets_ids: assetIds,
							},
						},
					});
					continue;
				}

			let method: IHttpRequestMethods = 'GET';
				let path = '';
				let query: Record<string, string | number | boolean | undefined> = {};
				let body: Record<string, unknown> | unknown[] | undefined;
				let requiresAuth = false;

				if (resource === 'marketData') {
					const tokenId = this.getNodeParameter('tokenId', itemIndex) as string;
					if (operation === 'getPrice') {
						const side = this.getNodeParameter('side', itemIndex) as string;
						method = 'GET';
						path = '/price';
						query = { token_id: tokenId, side };
					} else if (operation === 'getMidpoint') {
						method = 'GET';
						path = '/midpoint';
						query = { token_id: tokenId };
					} else if (operation === 'getOrderBook') {
						method = 'GET';
						path = '/book';
						query = { token_id: tokenId };
					}
				} else if (resource === 'order') {
					requiresAuth = true;
					if (operation === 'createOrder') {
						method = 'POST';
						path = '/order';

						const orderPayload = parseJsonInput(
							this.getNodeParameter('orderPayload', itemIndex),
							'Order Payload',
							this,
							itemIndex,
						);
						if (!orderPayload) {
							throw new NodeOperationError(this.getNode(), 'Order payload is required', {
								itemIndex,
							});
						}

						const orderType = this.getNodeParameter('orderType', itemIndex) as string;
						const postOnly = this.getNodeParameter('postOnly', itemIndex) as boolean;
						const owner = toOptionalString(this.getNodeParameter('owner', itemIndex, ''));

						body = {
							order: orderPayload,
							owner,
							orderType,
							postOnly,
						};
					} else if (operation === 'createOrders') {
						method = 'POST';
						path = '/orders';

						const ordersPayload = parseJsonInput(
							this.getNodeParameter('ordersPayload', itemIndex),
							'Orders Payload',
							this,
							itemIndex,
						);
						if (!ordersPayload) {
							throw new NodeOperationError(this.getNode(), 'Orders payload is required', {
								itemIndex,
							});
						}

						const orderType = this.getNodeParameter('orderType', itemIndex) as string;
						const postOnly = this.getNodeParameter('postOnly', itemIndex) as boolean;
						const owner = toOptionalString(this.getNodeParameter('owner', itemIndex, ''));

						body = {
							orders: ordersPayload,
							owner,
							orderType,
							postOnly,
						};
					} else if (operation === 'cancelOrder') {
						method = 'DELETE';
						path = '/order';
						const orderId = this.getNodeParameter('orderId', itemIndex) as string;
						body = { orderID: orderId };
					} else if (operation === 'cancelOrders') {
						method = 'DELETE';
						path = '/orders';
						const orderIdsRaw = this.getNodeParameter('orderIds', itemIndex) as string;
						const orderIds = orderIdsRaw
							.split(',')
							.map((value) => value.trim())
							.filter(Boolean);
						body = orderIds;
					} else if (operation === 'cancelAll') {
						method = 'DELETE';
						path = '/cancel-all';
					} else if (operation === 'cancelMarketOrders') {
						method = 'DELETE';
						path = '/cancel-market-orders';
						const market = toOptionalString(this.getNodeParameter('market', itemIndex, ''));
						const assetId = toOptionalString(this.getNodeParameter('assetId', itemIndex, ''));
						body = {
							market,
							asset_id: assetId,
						};
					} else if (operation === 'getOrder') {
						method = 'GET';
						const orderHash = this.getNodeParameter('orderHash', itemIndex) as string;
						path = `/data/order/${orderHash}`;
					} else if (operation === 'getActiveOrders') {
						method = 'GET';
						path = '/data/orders';
						const orderIdFilter = toOptionalString(
							this.getNodeParameter('orderIdFilter', itemIndex, ''),
						);
						const market = toOptionalString(this.getNodeParameter('market', itemIndex, ''));
						const assetId = toOptionalString(this.getNodeParameter('assetId', itemIndex, ''));
						query = {
							id: orderIdFilter,
							market,
							asset_id: assetId,
						};
					}
				}

				const requestBody = body ? JSON.stringify(body) : undefined;
				const pathWithQuery = `${path}${buildQueryString(query)}`;

			const requestOptions: IHttpRequestOptions = {
				method,
				url: `${BASE_URL}${pathWithQuery}`,
				headers: {
					Accept: 'application/json',
				},
				json: true,
			};

			if (requestBody) {
				requestOptions.headers = {
					...(requestOptions.headers as Record<string, string>),
					'Content-Type': 'application/json',
				};
				requestOptions.body = body as IDataObject | IDataObject[];
			}

				if (requiresAuth) {
					const credentials = (await this.getCredentials('polymarketClobApi')) as {
						apiKey: string;
						apiSecret: string;
						apiPassphrase: string;
						address: string;
					};

					const signatureMode = this.getNodeParameter('signatureMode', itemIndex) as string;
					let signature: string;
					let timestamp: string;

					if (signatureMode === 'manual') {
						signature = this.getNodeParameter('manualSignature', itemIndex) as string;
						timestamp = this.getNodeParameter('manualTimestamp', itemIndex) as string;
						if (!signature || !timestamp) {
							throw new NodeOperationError(this.getNode(), 'Manual signature and timestamp are required', {
								itemIndex,
							});
						}
					} else {
						if (!credentials.apiSecret) {
							throw new NodeOperationError(this.getNode(), 'API Secret is required for auto signature', {
								itemIndex,
							});
						}
						timestamp = Math.floor(Date.now() / 1000).toString();
						signature = buildHmacSignature(
							credentials.apiSecret,
							timestamp,
							method,
							pathWithQuery,
							requestBody,
						);
					}

				requestOptions.headers = {
					...(requestOptions.headers as Record<string, string>),
					POLY_API_KEY: credentials.apiKey,
					POLY_PASSPHRASE: credentials.apiPassphrase,
					POLY_ADDRESS: credentials.address,
					POLY_SIGNATURE: signature,
					POLY_TIMESTAMP: timestamp,
				};

					if (body && typeof body === 'object' && !Array.isArray(body)) {
						const bodyRecord = body as Record<string, unknown>;
						if (!bodyRecord.owner) {
							bodyRecord.owner = credentials.apiKey;
							requestOptions.body = bodyRecord as IDataObject;
						}
					}
				}

				const response = await this.helpers.httpRequest(requestOptions);
				returnData.push({ json: response as IDataObject });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: itemIndex });
				} else {
					throw error;
				}
			}
		}

		return [returnData];
	}
}
