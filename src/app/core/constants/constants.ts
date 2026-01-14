export const Languages = [
	{ display: 'EN', value: 'en', name: 'English', flag: 'assets/images/english-flag.png' },
	{ display: 'DE', value: 'de', name: 'German', flag: 'assets/images/german-flag.png' },
	{ display: 'ES', value: 'es', name: 'Spanish', flag: 'assets/images/spanish-flag.png' },
	{ display: 'FR', value: 'fr', name: 'French', flag: 'assets/images/french-flag.png' },
	{ display: 'IT', value: 'it', name: 'Italian', flag: 'assets/images/italian-flag.png' },
	{ display: 'TR', value: 'tr', name: 'Turkish', flag: 'assets/images/turkish-flag.png' }
];

export const statusCode = {
	accepted: "100000001",
	customer_contacted_fse_allocated: "100000002",
	fse_accepted: "100000003",
	fse_rejected: "100000004",
	en_route: "100000005",
	on_site: "100000006",
	fixed: "100000007",
	awaiting_customer_approval: "100000008",
	customer_reschedule: "100000009",
	active_accepted: "100000010",
	incomplete_fse_accepted: "100000011",
	submitted: "100000012"
}

export const app_config = {
  app: 'Resolve',
  user: '',
  email: '',
  version: '4.2.4',
  logo: 'sample.png',
  logoM: 'favicon.png',
  copyright: `${new Date().getFullYear()}`,
};