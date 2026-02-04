import { NodeConnectionTypes, type INodeProperties, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

const booleanOptions = [
	{ name: 'Not Set', value: '' },
	{ name: 'True', value: true },
	{ name: 'False', value: false },
];

const optionalBoolean = (
	displayName: string,
	name: string,
	description?: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'options',
	options: booleanOptions,
	default: '',
	description,
	routing: {
		request: {
			qs: {
				[name]: '={{$value === "" ? undefined : $value}}',
			},
		},
	},
});

const optionalNumber = (
	displayName: string,
	name: string,
	description?: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	default: 0,
	typeOptions: {
		minValue: 0,
	},
	description,
	routing: {
		request: {
			qs: {
				[name]: '={{$value || undefined}}',
			},
		},
	},
});

const optionalString = (
	displayName: string,
	name: string,
	description?: string,
	placeholder?: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	description,
	placeholder,
	routing: {
		request: {
			qs: {
				[name]: '={{$value || undefined}}',
			},
		},
	},
});

const optionalSelect = (
	displayName: string,
	name: string,
	options: Array<{ name: string; value: string | number }>,
	description?: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'options',
	options: [{ name: 'Not Set', value: '' }, ...options],
	default: '',
	description,
	routing: {
		request: {
			qs: {
				[name]: '={{$value === "" ? undefined : $value}}',
			},
		},
	},
});

const resourceProperty: INodeProperties = {
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{ name: 'Comment', value: 'comments' },
		{ name: 'Event', value: 'events' },
		{ name: 'Market', value: 'markets' },
		{ name: 'Profile', value: 'profiles' },
		{ name: 'Search', value: 'search' },
		{ name: 'Series', value: 'series' },
		{ name: 'Sport', value: 'sports' },
		{ name: 'Tag', value: 'tags' },
	],
	default: 'sports',
};

const sportsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['sports'],
			},
		},
		options: [
			{
				name: 'Get Sports Metadata',
				value: 'getMetadata',
				action: 'Get sports metadata',
				description: 'Get sports metadata information',
				routing: {
					request: {
						method: 'GET',
						url: '/sports',
					},
				},
			},
			{
				name: 'List Teams',
				value: 'listTeams',
				action: 'List teams',
				routing: {
					request: {
						method: 'GET',
						url: '/teams',
					},
				},
			},
			{
				name: 'Get Valid Sports Market Types',
				value: 'getMarketTypes',
				action: 'Get valid sports market types',
				routing: {
					request: {
						method: 'GET',
						url: '/sports/market-types',
					},
				},
			},
		],
		default: 'getMetadata',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['sports'],
				operation: ['listTeams'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of teams to return'),
			optionalNumber('Offset', 'offset', 'Number of teams to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalString('League', 'league', 'Filter by league (comma-separated)'),
			optionalString('Name', 'name', 'Filter by team name (comma-separated)'),
			optionalString('Abbreviation', 'abbreviation', 'Filter by team abbreviation (comma-separated)'),
		],
	},
];

const tagsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['tags'],
			},
		},
		options: [
			{
				name: 'Get By ID',
				value: 'getById',
				action: 'Get a tag by id',
				description: 'Get a tag by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/{{$parameter.tagId}}',
					},
				},
			},
			{
				name: 'Get By Slug',
				value: 'getBySlug',
				action: 'Get a tag by slug',
				description: 'Get a tag by slug',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/slug/{{$parameter.tagSlug}}',
					},
				},
			},
			{
				name: 'Get Related Tags (Relationships) By Tag ID',
				value: 'getRelatedRelationshipsById',
				action: 'Get related tag relationships by tag id',
				description: 'Get related tag relationships by tag ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/{{$parameter.tagId}}/related-tags',
					},
				},
			},
			{
				name: 'Get Related Tags (Relationships) By Tag Slug',
				value: 'getRelatedRelationshipsBySlug',
				action: 'Get related tag relationships by tag slug',
				description: 'Get related tag relationships by tag slug',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/slug/{{$parameter.tagSlug}}/related-tags',
					},
				},
			},
			{
				name: 'Get Tags Related To A Tag ID',
				value: 'getRelatedTagsById',
				action: 'Get tags related to a tag id',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/{{$parameter.tagId}}/related-tags/tags',
					},
				},
			},
			{
				name: 'Get Tags Related To A Tag Slug',
				value: 'getRelatedTagsBySlug',
				action: 'Get tags related to a tag slug',
				routing: {
					request: {
						method: 'GET',
						url: '=/tags/slug/{{$parameter.tagSlug}}/related-tags/tags',
					},
				},
			},
			{
				name: 'List',
				value: 'list',
				action: 'List tags',
				description: 'List tags',
				routing: {
					request: {
						method: 'GET',
						url: '/tags',
					},
				},
			},
		],
		default: 'list',
	},
	{
		displayName: 'Tag ID',
		name: 'tagId',
		type: 'string',
		default: '',
		required: true,
		description: 'ID of the tag',
		displayOptions: {
			show: {
				resource: ['tags'],
				operation: ['getById', 'getRelatedRelationshipsById', 'getRelatedTagsById'],
			},
		},
	},
	{
		displayName: 'Tag Slug',
		name: 'tagSlug',
		type: 'string',
		default: '',
		required: true,
		description: 'Slug of the tag',
		displayOptions: {
			show: {
				resource: ['tags'],
				operation: ['getBySlug', 'getRelatedRelationshipsBySlug', 'getRelatedTagsBySlug'],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['tags'],
				operation: ['list'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of tags to return'),
			optionalNumber('Offset', 'offset', 'Number of tags to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalBoolean('Include Template', 'include_template', 'Whether to include templates'),
			optionalBoolean('Is Carousel', 'is_carousel', 'Whether to only return carousel tags'),
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['tags'],
				operation: ['getById', 'getBySlug'],
			},
		},
		options: [optionalBoolean('Include Template', 'include_template', 'Whether to include templates')],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['tags'],
				operation: [
					'getRelatedRelationshipsById',
					'getRelatedRelationshipsBySlug',
					'getRelatedTagsById',
					'getRelatedTagsBySlug',
				],
			},
		},
		options: [
			optionalBoolean('Omit Empty', 'omit_empty', 'Whether to omit empty results'),
			optionalSelect(
				'Status',
				'status',
				[
					{ name: 'Active', value: 'active' },
					{ name: 'Inactive', value: 'inactive' },
				],
				'Filter relationships by status',
			),
		],
	},
];

const eventsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['events'],
			},
		},
		options: [
			{
				name: 'List',
				value: 'list',
				action: 'List events',
				description: 'List events',
				routing: {
					request: {
						method: 'GET',
						url: '/events',
					},
				},
			},
			{
				name: 'Get By ID',
				value: 'getById',
				action: 'Get an event by id',
				description: 'Get an event by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/events/{{$parameter.eventId}}',
					},
				},
			},
			{
				name: 'Get By Slug',
				value: 'getBySlug',
				action: 'Get an event by slug',
				description: 'Get an event by slug',
				routing: {
					request: {
						method: 'GET',
						url: '=/events/slug/{{$parameter.eventSlug}}',
					},
				},
			},
			{
				name: 'Get Event Tags',
				value: 'getTags',
				action: 'Get tags for an event',
				description: 'Get tags for an event',
				routing: {
					request: {
						method: 'GET',
						url: '=/events/{{$parameter.eventId}}/tags',
					},
				},
			},
		],
		default: 'list',
	},
	{
		displayName: 'Event ID',
		name: 'eventId',
		type: 'string',
		default: '',
		required: true,
		description: 'ID of the event',
		displayOptions: {
			show: {
				resource: ['events'],
				operation: ['getById', 'getTags'],
			},
		},
	},
	{
		displayName: 'Event Slug',
		name: 'eventSlug',
		type: 'string',
		default: '',
		required: true,
		description: 'Slug of the event',
		displayOptions: {
			show: {
				resource: ['events'],
				operation: ['getBySlug'],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['events'],
				operation: ['list'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of events to return'),
			optionalNumber('Offset', 'offset', 'Number of events to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalString('ID', 'id', 'Filter by event IDs (comma-separated)'),
			optionalString('Tag ID', 'tag_id', 'Filter by tag IDs (comma-separated)'),
			optionalString('Exclude Tag ID', 'exclude_tag_id', 'Exclude tag IDs (comma-separated)'),
			optionalString('Slug', 'slug', 'Filter by event slugs (comma-separated)'),
			optionalString('Tag Slug', 'tag_slug', 'Filter by tag slugs (comma-separated)'),
			optionalBoolean('Related Tags', 'related_tags', 'Whether to include related tags'),
			optionalBoolean('Active', 'active', 'Whether to only return active events'),
			optionalBoolean('Archived', 'archived', 'Whether to include archived events'),
			optionalBoolean('Featured', 'featured', 'Whether to only return featured events'),
			optionalBoolean('Cyom', 'cyom', 'Whether to only return CYOM events'),
			optionalBoolean('Include Chat', 'include_chat', 'Whether to include chat'),
			optionalBoolean('Include Template', 'include_template', 'Whether to include templates'),
			optionalString('Recurrence', 'recurrence', 'Filter by recurrence'),
			optionalBoolean('Closed', 'closed', 'Whether to include closed events'),
			optionalNumber('Liquidity Min', 'liquidity_min', 'Minimum liquidity'),
			optionalNumber('Liquidity Max', 'liquidity_max', 'Maximum liquidity'),
			optionalNumber('Volume Min', 'volume_min', 'Minimum volume'),
			optionalNumber('Volume Max', 'volume_max', 'Maximum volume'),
			{
				displayName: 'Start Date Min',
				name: 'start_date_min',
				type: 'dateTime',
				default: '',
				description: 'Minimum start date',
				routing: {
					request: {
						qs: {
							start_date_min: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'Start Date Max',
				name: 'start_date_max',
				type: 'dateTime',
				default: '',
				description: 'Maximum start date',
				routing: {
					request: {
						qs: {
							start_date_max: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'End Date Min',
				name: 'end_date_min',
				type: 'dateTime',
				default: '',
				description: 'Minimum end date',
				routing: {
					request: {
						qs: {
							end_date_min: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'End Date Max',
				name: 'end_date_max',
				type: 'dateTime',
				default: '',
				description: 'Maximum end date',
				routing: {
					request: {
						qs: {
							end_date_max: '={{$value || undefined}}',
						},
					},
				},
			},
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['events'],
				operation: ['getById', 'getBySlug'],
			},
		},
		options: [
			optionalBoolean('Include Chat', 'include_chat', 'Whether to include chat'),
			optionalBoolean('Include Template', 'include_template', 'Whether to include templates'),
		],
	},
];

const marketsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['markets'],
			},
		},
		options: [
			{
				name: 'List',
				value: 'list',
				action: 'List markets',
				description: 'List markets',
				routing: {
					request: {
						method: 'GET',
						url: '/markets',
					},
				},
			},
			{
				name: 'Get By ID',
				value: 'getById',
				action: 'Get a market by id',
				description: 'Get a market by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/markets/{{$parameter.marketId}}',
					},
				},
			},
			{
				name: 'Get By Slug',
				value: 'getBySlug',
				action: 'Get a market by slug',
				description: 'Get a market by slug',
				routing: {
					request: {
						method: 'GET',
						url: '=/markets/slug/{{$parameter.marketSlug}}',
					},
				},
			},
			{
				name: 'Get Market Tags',
				value: 'getTags',
				action: 'Get tags for a market',
				description: 'Get tags for a market',
				routing: {
					request: {
						method: 'GET',
						url: '=/markets/{{$parameter.marketId}}/tags',
					},
				},
			},
		],
		default: 'list',
	},
	{
		displayName: 'Market ID',
		name: 'marketId',
		type: 'string',
		default: '',
		required: true,
		description: 'ID of the market',
		displayOptions: {
			show: {
				resource: ['markets'],
				operation: ['getById', 'getTags'],
			},
		},
	},
	{
		displayName: 'Market Slug',
		name: 'marketSlug',
		type: 'string',
		default: '',
		required: true,
		description: 'Slug of the market',
		displayOptions: {
			show: {
				resource: ['markets'],
				operation: ['getBySlug'],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['markets'],
				operation: ['list'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of markets to return'),
			optionalNumber('Offset', 'offset', 'Number of markets to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalString('ID', 'id', 'Filter by market IDs (comma-separated)'),
			optionalString('Slug', 'slug', 'Filter by market slugs (comma-separated)'),
			optionalString('CLOB Token IDs', 'clob_token_ids', 'Filter by CLOB token IDs (comma-separated)'),
			optionalString('Condition IDs', 'condition_ids', 'Filter by condition IDs (comma-separated)'),
			optionalString(
				'Market Maker Address',
				'market_maker_address',
				'Filter by market maker addresses (comma-separated)',
			),
			optionalNumber('Liquidity Num Min', 'liquidity_num_min', 'Minimum liquidity'),
			optionalNumber('Liquidity Num Max', 'liquidity_num_max', 'Maximum liquidity'),
			optionalNumber('Volume Num Min', 'volume_num_min', 'Minimum volume'),
			optionalNumber('Volume Num Max', 'volume_num_max', 'Maximum volume'),
			{
				displayName: 'Start Date Min',
				name: 'start_date_min',
				type: 'dateTime',
				default: '',
				description: 'Minimum start date',
				routing: {
					request: {
						qs: {
							start_date_min: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'Start Date Max',
				name: 'start_date_max',
				type: 'dateTime',
				default: '',
				description: 'Maximum start date',
				routing: {
					request: {
						qs: {
							start_date_max: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'End Date Min',
				name: 'end_date_min',
				type: 'dateTime',
				default: '',
				description: 'Minimum end date',
				routing: {
					request: {
						qs: {
							end_date_min: '={{$value || undefined}}',
						},
					},
				},
			},
			{
				displayName: 'End Date Max',
				name: 'end_date_max',
				type: 'dateTime',
				default: '',
				description: 'Maximum end date',
				routing: {
					request: {
						qs: {
							end_date_max: '={{$value || undefined}}',
						},
					},
				},
			},
			optionalString('Tag ID', 'tag_id', 'Filter by tag IDs (comma-separated)'),
			optionalBoolean('Related Tags', 'related_tags', 'Whether to include related tags'),
			optionalBoolean('Cyom', 'cyom', 'Whether to only return CYOM markets'),
			optionalString('UMA Resolution Status', 'uma_resolution_status', 'Filter by UMA resolution status'),
			optionalString('Game ID', 'game_id', 'Filter by game IDs (comma-separated)'),
			optionalString(
				'Sports Market Types',
				'sports_market_types',
				'Filter by sports market types (comma-separated)',
			),
			optionalNumber('Rewards Min Size', 'rewards_min_size', 'Minimum rewards size'),
			optionalString('Question IDs', 'question_ids', 'Filter by question IDs (comma-separated)'),
			optionalBoolean('Include Tag', 'include_tag', 'Whether to include tags'),
			optionalBoolean('Closed', 'closed', 'Whether to include closed markets'),
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['markets'],
				operation: ['getById', 'getBySlug'],
			},
		},
		options: [optionalBoolean('Include Tag', 'include_tag', 'Whether to include tags')],
	},
];

const seriesDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['series'],
			},
		},
		options: [
			{
				name: 'List',
				value: 'list',
				action: 'List series',
				description: 'List series',
				routing: {
					request: {
						method: 'GET',
						url: '/series',
					},
				},
			},
			{
				name: 'Get By ID',
				value: 'getById',
				action: 'Get a series by id',
				description: 'Get a series by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/series/{{$parameter.seriesId}}',
					},
				},
			},
		],
		default: 'list',
	},
	{
		displayName: 'Series ID',
		name: 'seriesId',
		type: 'string',
		default: '',
		required: true,
		description: 'ID of the series',
		displayOptions: {
			show: {
				resource: ['series'],
				operation: ['getById'],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['series'],
				operation: ['list'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of series to return'),
			optionalNumber('Offset', 'offset', 'Number of series to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalString('Slug', 'slug', 'Filter by series slugs (comma-separated)'),
			optionalString('Categories IDs', 'categories_ids', 'Filter by category IDs (comma-separated)'),
			optionalString('Categories Labels', 'categories_labels', 'Filter by category labels (comma-separated)'),
			optionalBoolean('Closed', 'closed', 'Whether to include closed series'),
			optionalBoolean('Include Chat', 'include_chat', 'Whether to include chat'),
			optionalString('Recurrence', 'recurrence', 'Filter by recurrence'),
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['series'],
				operation: ['getById'],
			},
		},
		options: [optionalBoolean('Include Chat', 'include_chat', 'Whether to include chat')],
	},
];

const commentsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['comments'],
			},
		},
		options: [
			{
				name: 'List',
				value: 'list',
				action: 'List comments',
				description: 'List comments',
				routing: {
					request: {
						method: 'GET',
						url: '/comments',
					},
				},
			},
			{
				name: 'Get By Comment ID',
				value: 'getById',
				action: 'Get a comment by id',
				description: 'Get a comment by ID',
				routing: {
					request: {
						method: 'GET',
						url: '=/comments/{{$parameter.commentId}}',
					},
				},
			},
			{
				name: 'Get By User Address',
				value: 'getByUserAddress',
				action: 'Get comments by user address',
				description: 'Get comments by user address',
				routing: {
					request: {
						method: 'GET',
						url: '=/comments/user_address/{{$parameter.userAddress}}',
					},
				},
			},
		],
		default: 'list',
	},
	{
		displayName: 'Comment ID',
		name: 'commentId',
		type: 'string',
		default: '',
		required: true,
		description: 'ID of the comment',
		displayOptions: {
			show: {
				resource: ['comments'],
				operation: ['getById'],
			},
		},
	},
	{
		displayName: 'User Address',
		name: 'userAddress',
		type: 'string',
		default: '',
		required: true,
		description: 'Wallet address of the user',
		displayOptions: {
			show: {
				resource: ['comments'],
				operation: ['getByUserAddress'],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['comments'],
				operation: ['list'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of comments to return'),
			optionalNumber('Offset', 'offset', 'Number of comments to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalSelect(
				'Parent Entity Type',
				'parent_entity_type',
				[
					{ name: 'Event', value: 'Event' },
					{ name: 'Series', value: 'Series' },
					{ name: 'Market', value: 'market' },
				],
				'Filter by parent entity type',
			),
			optionalString('Parent Entity ID', 'parent_entity_id', 'Filter by parent entity ID'),
			optionalBoolean('Get Positions', 'get_positions', 'Whether to include positions'),
			optionalBoolean('Holders Only', 'holders_only', 'Whether to return only holders'),
		],
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['comments'],
				operation: ['getById'],
			},
		},
		options: [optionalBoolean('Get Positions', 'get_positions', 'Whether to include positions')],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['comments'],
				operation: ['getByUserAddress'],
			},
		},
		options: [
			optionalNumber('Limit', 'limit', 'Max number of comments to return'),
			optionalNumber('Offset', 'offset', 'Number of comments to skip'),
			optionalString('Order', 'order', 'Field to order by'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
		],
	},
];

const profilesDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['profiles'],
			},
		},
		options: [
			{
				name: 'Get Public Profile',
				value: 'getPublicProfile',
				action: 'Get a public profile by wallet address',
				description: 'Get a public profile by wallet address',
				routing: {
					request: {
						method: 'GET',
						url: '/public-profile',
					},
				},
			},
		],
		default: 'getPublicProfile',
	},
	{
		displayName: 'Wallet Address',
		name: 'walletAddress',
		type: 'string',
		default: '',
		required: true,
		description: 'Wallet address to lookup',
		displayOptions: {
			show: {
				resource: ['profiles'],
				operation: ['getPublicProfile'],
			},
		},
		routing: {
			request: {
				qs: {
					address: '={{$value}}',
				},
			},
		},
	},
];

const searchDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['search'],
			},
		},
		options: [
			{
				name: 'Public Search',
				value: 'publicSearch',
				action: 'Run a public search',
				description: 'Search across events, tags, and profiles',
				routing: {
					request: {
						method: 'GET',
						url: '/public-search',
					},
				},
			},
		],
		default: 'publicSearch',
	},
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		default: '',
		required: true,
		description: 'Search query',
		displayOptions: {
			show: {
				resource: ['search'],
				operation: ['publicSearch'],
			},
		},
		routing: {
			request: {
				qs: {
					q: '={{$value}}',
				},
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['search'],
				operation: ['publicSearch'],
			},
		},
		options: [
			optionalBoolean('Cache', 'cache', 'Whether to use cache'),
			optionalString('Events Status', 'events_status', 'Filter events by status'),
			optionalNumber('Limit Per Type', 'limit_per_type', 'Max number of results per type'),
			optionalNumber('Page', 'page', 'Page number'),
			optionalString('Events Tag', 'events_tag', 'Filter by event tag'),
			optionalBoolean('Keep Closed Markets', 'keep_closed_markets', 'Whether to keep closed markets'),
			optionalString('Sort', 'sort', 'Sort field'),
			optionalBoolean('Ascending', 'ascending', 'Whether to sort ascending'),
			optionalBoolean('Search Tags', 'search_tags', 'Whether to include tags in search'),
			optionalBoolean('Search Profiles', 'search_profiles', 'Whether to include profiles in search'),
			optionalString('Recurrence', 'recurrence', 'Filter by recurrence'),
			optionalNumber('Exclude Tag ID', 'exclude_tag_id', 'Exclude a tag ID'),
			optionalBoolean('Optimized', 'optimized', 'Whether to use optimized search'),
		],
	},
];

export class PolymarketGamma implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Polymarket Gamma',
		name: 'polymarketGamma',
		icon: { light: 'file:../../icons/polymarket.svg', dark: 'file:../../icons/polymarket.dark.svg' },
		group: ['input'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume the Polymarket Gamma API',
		defaults: {
			name: 'Polymarket Gamma',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'polymarketGammaApi',
				required: false,
			},
		],
		requestDefaults: {
			baseURL: 'https://gamma-api.polymarket.com',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			resourceProperty,
			...sportsDescription,
			...tagsDescription,
			...eventsDescription,
			...marketsDescription,
			...seriesDescription,
			...commentsDescription,
			...profilesDescription,
			...searchDescription,
		],
	};
}
