// API service for fetching real honeypot data
const API_BASE_URL = import.meta.env.DEV 
  ? '/api/dashboard' 
  : '/api/dashboard';

export interface ApiAttack {
  id: number;
  attackTime: string;
  attackerIp: string;
  country: string;
  attackType: string;
  severity: string;
  isBlocked: boolean;
  fingerprintHash: string;
  requestInfo: {
    method: string;
    path: string;
    userAgent: string;
    requestBody: string;
    requestHeaders: string;
  };
  locationInfo: {
    country: string;
    city: string;
    latitude: number | null;
    longitude: number | null;
  };
}

export interface ApiResponse {
  totalAttacks: number;
  criticalAttacks: number;
  blockedIps: number;
  distinctCountries: number;
  allAttacks: ApiAttack[];
}

// Transform API data to match our component interface
export interface Attack {
  id: string;
  timestamp: string;
  ip: string;
  fingerprintHash: string;
  country: string;
  countryCode: string;
  city: string;
  lat: number;
  lng: number;
  userAgent: string;
  requestMethod: string;
  requestPath: string;
  requestHeaders: Record<string, string>;
  requestBody: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  attackType: string;
  isBlocked: boolean;
}

export interface HoneypotLink {
  id: string;
  url: string;
  type: string;
  status: 'active' | 'inactive';
  hits: number;
}

// Transform API response to our component format
export const transformApiData = (apiData: ApiResponse): {
  attacks: Attack[];
  honeypotLinks: HoneypotLink[];
  stats: {
    totalAttacks: number;
    criticalAttacks: number;
    blockedAttacks: number;
    distinctCountries: number;
  };
} => {
  const attacks: Attack[] = apiData.allAttacks.map((attack) => {
    // Parse request headers from string format
    const headers: Record<string, string> = {};
    if (attack.requestInfo.requestHeaders) {
      attack.requestInfo.requestHeaders.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split(': ');
        if (key && valueParts.length > 0) {
          headers[key.trim()] = valueParts.join(': ').trim();
        }
      });
    }

    // Determine severity based on attack type or use default
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
    if (attack.severity) {
      severity = attack.severity.toLowerCase() as 'low' | 'medium' | 'high' | 'critical';
    } else {
      // Auto-assign severity based on attack type
      switch (attack.attackType.toLowerCase()) {
        case 'sql injection':
        case 'code injection':
          severity = 'critical';
          break;
        case 'brute force':
        case 'xss':
        case 'cross-site scripting (xss)':
          severity = 'high';
          break;
        case 'scanning':
        case 'file access':
          severity = 'medium';
          break;
        default:
          severity = 'low';
      }
    }

    // Get coordinates or use default
    const lat = attack.locationInfo.latitude || 0;
    const lng = attack.locationInfo.longitude || 0;

    // Generate country code (you might want to implement a proper mapping)
    const countryCode = getCountryCode(attack.country);

    return {
      id: attack.id.toString(),
      timestamp: attack.attackTime,
      ip: attack.attackerIp,
      fingerprintHash: attack.fingerprintHash,
      country: attack.country || 'Unknown',
      countryCode,
      city: attack.locationInfo.city || 'Unknown',
      lat,
      lng,
      userAgent: attack.requestInfo.userAgent,
      requestMethod: attack.requestInfo.method,
      requestPath: attack.requestInfo.path,
      requestHeaders: headers,
      requestBody: attack.requestInfo.requestBody,
      severity,
      attackType: attack.attackType,
      isBlocked: attack.isBlocked
    };
  });

  // Generate honeypot links based on attack paths
  const honeypotLinks: HoneypotLink[] = [
    { id: '1', url: 'https://honypot.runasp.net/api/search', type: 'API Endpoint', status: 'active', hits: attacks.length },
    { id: '2', url: 'https://honypot.runasp.net/admin', type: 'Admin Panel', status: 'active', hits: Math.floor(attacks.length * 0.3) },
    { id: '3', url: 'https://honypot.runasp.net/login', type: 'Login Page', status: 'active', hits: Math.floor(attacks.length * 0.2) },
  ];

  return {
    attacks,
    honeypotLinks,
    stats: {
      totalAttacks: apiData.totalAttacks,
      criticalAttacks: apiData.criticalAttacks,
      blockedAttacks: apiData.blockedIps,
      distinctCountries: apiData.distinctCountries
    }
  };
};

// Simple country code mapping (you might want to use a proper library)
const getCountryCode = (country: string): string => {
  const countryMap: Record<string, string> = {
    'Unknown': 'XX',
    'United States': 'US',
    'China': 'CN',
    'Russia': 'RU',
    'Germany': 'DE',
    'United Kingdom': 'GB',
    'France': 'FR',
    'Japan': 'JP',
    'South Korea': 'KR',
    'India': 'IN',
    'Brazil': 'BR',
    'Canada': 'CA',
    'Australia': 'AU',
    'Italy': 'IT',
    'Spain': 'ES',
    'Netherlands': 'NL',
    'Sweden': 'SE',
    'Norway': 'NO',
    'Denmark': 'DK',
    'Finland': 'FI',
    'Poland': 'PL',
    'Turkey': 'TR',
    'Iran': 'IR',
    'Vietnam': 'VN',
    'Thailand': 'TH',
    'Indonesia': 'ID',
    'Malaysia': 'MY',
    'Philippines': 'PH',
    'Singapore': 'SG',
    'Taiwan': 'TW',
    'Hong Kong': 'HK',
    'Israel': 'IL',
    'Saudi Arabia': 'SA',
    'UAE': 'AE',
    'Egypt': 'EG',
    'South Africa': 'ZA',
    'Nigeria': 'NG',
    'Kenya': 'KE',
    'Morocco': 'MA',
    'Algeria': 'DZ',
    'Tunisia': 'TN',
    'Libya': 'LY',
    'Sudan': 'SD',
    'Ethiopia': 'ET',
    'Ghana': 'GH',
    'Uganda': 'UG',
    'Tanzania': 'TZ',
    'Zimbabwe': 'ZW',
    'Botswana': 'BW',
    'Namibia': 'NA',
    'Zambia': 'ZM',
    'Malawi': 'MW',
    'Mozambique': 'MZ',
    'Madagascar': 'MG',
    'Mauritius': 'MU',
    'Seychelles': 'SC',
    'Comoros': 'KM',
    'Djibouti': 'DJ',
    'Somalia': 'SO',
    'Eritrea': 'ER',
    'Chad': 'TD',
    'Niger': 'NE',
    'Mali': 'ML',
    'Burkina Faso': 'BF',
    'Senegal': 'SN',
    'Guinea': 'GN',
    'Sierra Leone': 'SL',
    'Liberia': 'LR',
    'Ivory Coast': 'CI',
    'Togo': 'TG',
    'Benin': 'BJ',
    'Cameroon': 'CM',
    'Central African Republic': 'CF',
    'Equatorial Guinea': 'GQ',
    'Gabon': 'GA',
    'Congo': 'CG',
    'Democratic Republic of the Congo': 'CD',
    'Angola': 'AO',
    'Lesotho': 'LS',
    'Swaziland': 'SZ'
  };
  
  return countryMap[country] || 'XX';
};

// Temporary fallback data based on your API response
const fallbackApiData: ApiResponse = {
  "totalAttacks": 8,
  "criticalAttacks": 8,
  "blockedIps": 0,
  "distinctCountries": 1,
  "allAttacks": [
    {
      "id": 8,
      "attackTime": "2025-10-21T18:15:10.3537654",
      "attackerIp": "41.46.58.126",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "b70ead6e2bda3d4a76dcfb46909a76fe",
      "requestInfo": {
        "method": "GET",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36\nx-visitor-id: b70ead6e2bda3d4a76dcfb46909a76fe\nsec-ch-ua-platform: \"Windows\"\nsec-ch-ua: \"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"\nsec-ch-ua-mobile: ?0\nsec-fetch-site: same-origin\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=1, i\nX-REWRITE-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Al Fayyum",
        "latitude": 29.3082,
        "longitude": 30.8446
      }
    },
    {
      "id": 7,
      "attackTime": "2025-10-21T18:15:09.5142381",
      "attackerIp": "41.46.58.126",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "b70ead6e2bda3d4a76dcfb46909a76fe",
      "requestInfo": {
        "method": "GET",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36\nx-visitor-id: b70ead6e2bda3d4a76dcfb46909a76fe\nsec-ch-ua-platform: \"Windows\"\nsec-ch-ua: \"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"\nsec-ch-ua-mobile: ?0\nsec-fetch-site: same-origin\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=1, i\nX-REWRITE-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Al Fayyum",
        "latitude": 29.3082,
        "longitude": 30.8446
      }
    },
    {
      "id": 6,
      "attackTime": "2025-10-20T22:43:22.55871",
      "attackerIp": "102.47.199.113",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "f83cd947e522c545fa0af732d7a9d597",
      "requestInfo": {
        "method": "GET",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0.1 Mobile/15E148 Safari/604.1",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br\nAccept-Language: en-GB,en-US;q=0.9,en;q=0.8\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0.1 Mobile/15E148 Safari/604.1\nsec-fetch-site: same-origin\nx-visitor-id: f83cd947e522c545fa0af732d7a9d597\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=3, i\nX-REWRITE-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Cairo",
        "latitude": 30.0507,
        "longitude": 31.2489
      }
    },
    {
      "id": 5,
      "attackTime": "2025-10-20T22:43:13.6299307",
      "attackerIp": "102.47.199.113",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "f83cd947e522c545fa0af732d7a9d597",
      "requestInfo": {
        "method": "GET",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0.1 Mobile/15E148 Safari/604.1",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br\nAccept-Language: en-GB,en-US;q=0.9,en;q=0.8\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0.1 Mobile/15E148 Safari/604.1\nsec-fetch-site: same-origin\nx-visitor-id: f83cd947e522c545fa0af732d7a9d597\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=3, i\nX-REWRITE-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: /api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Cairo",
        "latitude": 30.0507,
        "longitude": 31.2489
      }
    },
    {
      "id": 4,
      "attackTime": "2025-10-20T19:04:16.4484111",
      "attackerIp": "196.157.113.149",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "38f5a27f7f69c9aa81fecd5ed1c2c7be",
      "requestInfo": {
        "method": "GET",
        "path": "//api/search",
        "userAgent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36\nx-visitor-id: 38f5a27f7f69c9aa81fecd5ed1c2c7be\nsec-ch-ua-platform: \"Android\"\nsec-ch-ua: \"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"\nsec-ch-ua-mobile: ?1\nsec-fetch-site: same-origin\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=1, i\nX-REWRITE-URL: //api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: //api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Cairo",
        "latitude": 30.0507,
        "longitude": 31.2489
      }
    },
    {
      "id": 3,
      "attackTime": "2025-10-20T19:04:13.9335776",
      "attackerIp": "196.157.113.149",
      "country": "Egypt",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "38f5a27f7f69c9aa81fecd5ed1c2c7be",
      "requestInfo": {
        "method": "GET",
        "path": "//api/search",
        "userAgent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nConnection: close\nHost: honypot.runasp.net\nReferer: https://honypot.runasp.net/honeypot-tester.html\nUser-Agent: Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36\nx-visitor-id: 38f5a27f7f69c9aa81fecd5ed1c2c7be\nsec-ch-ua-platform: \"Android\"\nsec-ch-ua: \"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"\nsec-ch-ua-mobile: ?1\nsec-fetch-site: same-origin\nsec-fetch-mode: cors\nsec-fetch-dest: empty\npriority: u=1, i\nX-REWRITE-URL: //api/search?q=%27+OR+%271%27%3D%271%27+--\nX-ORIGINAL-URL: //api/search?q=%27+OR+%271%27%3D%271%27+--"
      },
      "locationInfo": {
        "country": "Egypt",
        "city": "Cairo",
        "latitude": 30.0507,
        "longitude": 31.2489
      }
    },
    {
      "id": 2,
      "attackTime": "2025-10-20T18:28:46.5457424",
      "attackerIp": "::1",
      "country": "Unknown",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "localhost-test-fingerprint-1",
      "requestInfo": {
        "method": "OPTIONS",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nHost: localhost:7194\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nAccess-Control-Request-Headers: x-visitor-id\nAccess-Control-Request-Method: GET\nOrigin: null\nsec-fetch-mode: cors\nsec-fetch-site: cross-site\nsec-fetch-dest: empty\npriority: u=1, i"
      },
      "locationInfo": {
        "country": "Unknown",
        "city": "Unknown",
        "latitude": null,
        "longitude": null
      }
    },
    {
      "id": 1,
      "attackTime": "2025-10-20T18:28:45.243174",
      "attackerIp": "::1",
      "country": "Unknown",
      "attackType": "SQL Injection",
      "severity": "",
      "isBlocked": false,
      "fingerprintHash": "localhost-test-fingerprint-2",
      "requestInfo": {
        "method": "OPTIONS",
        "path": "/api/search",
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        "requestBody": "",
        "requestHeaders": "Accept: */*\nHost: localhost:7194\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36\nAccept-Encoding: gzip, deflate, br, zstd\nAccept-Language: en-US,en-GB;q=0.9,en;q=0.8,ar;q=0.7,fr;q=0.6\nAccess-Control-Request-Headers: x-visitor-id\nAccess-Control-Request-Method: GET\nOrigin: null\nsec-fetch-mode: cors\nsec-fetch-site: cross-site\nsec-fetch-dest: empty\npriority: u=1, i"
      },
      "locationInfo": {
        "country": "Unknown",
        "city": "Unknown",
        "latitude": null,
        "longitude": null
      }
    }
  ]
};

// Unblock fingerprint hash
export const unblockFingerprint = async (fingerprintHash: string): Promise<{ success: boolean; message: string }> => {
  try {
    const requestBody = {
      fingerprintHash: fingerprintHash
    };
    
    console.log('Unblocking fingerprint - Request URL:', `${API_BASE_URL}/unblock-ip`);
    console.log('Unblocking fingerprint - Request Body:', JSON.stringify(requestBody, null, 2));
    console.log('Unblocking fingerprint - Hash:', fingerprintHash);
    
    const response = await fetch(`${API_BASE_URL}/unblock-ip`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
      body: JSON.stringify(requestBody)
    });
    
    console.log('Unblock response status:', response.status);
    console.log('Unblock response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.status === 404) {
      const errorData = await response.json();
      console.error('Unblock API 404 Error:', errorData);
      return {
        success: false,
        message: errorData.message || `Fingerprint ${fingerprintHash} is not currently blocked`
      };
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Unblock API Error Response:', errorText);
      console.error('Unblock API Error Status:', response.status);
      return {
        success: false,
        message: `Failed to unblock fingerprint: ${response.status} - ${errorText}`
      };
    }
    
    const result = await response.json();
    console.log('Unblock result:', result);
    
    return {
      success: true,
      message: result.message || `Fingerprint ${fingerprintHash} has been successfully unblocked`
    };
  } catch (error) {
    console.error('Error unblocking fingerprint:', error);
    console.error('Error type:', typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('CORS or Network Error detected');
      return {
        success: false,
        message: 'Network error: Unable to connect to API. Please check CORS settings.'
      };
    }
    
    return {
      success: false,
      message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
};

// Block fingerprint hash
export const blockFingerprint = async (fingerprintHash: string): Promise<{ success: boolean; message: string }> => {
  try {
    const requestBody = {
      fingerprintHash: fingerprintHash
    };
    
    console.log('Blocking fingerprint - Request URL:', `${API_BASE_URL}/block-ip`);
    console.log('Blocking fingerprint - Request Body:', JSON.stringify(requestBody, null, 2));
    console.log('Blocking fingerprint - Hash:', fingerprintHash);
    
    const response = await fetch(`${API_BASE_URL}/block-ip`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
      body: JSON.stringify(requestBody)
    });
    
    console.log('Block response status:', response.status);
    console.log('Block response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.status === 400) {
      const errorData = await response.json();
      console.error('Block API 400 Error:', errorData);
      return {
        success: false,
        message: errorData.message || 'Fingerprint hash is required'
      };
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Block API Error Response:', errorText);
      console.error('Block API Error Status:', response.status);
      return {
        success: false,
        message: `Failed to block fingerprint: ${response.status} - ${errorText}`
      };
    }
    
    const result = await response.json();
    console.log('Block result:', result);
    
    return {
      success: true,
      message: result.message || `Fingerprint ${fingerprintHash} has been successfully blocked`
    };
  } catch (error) {
    console.error('Error blocking fingerprint:', error);
    console.error('Error type:', typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('CORS or Network Error detected');
      return {
        success: false,
        message: 'Network error: Unable to connect to API. Please check CORS settings.'
      };
    }
    
    return {
      success: false,
      message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
};

// Endpoint stats interfaces
export interface EndpointDetail {
  endpoint: string;
  method: string;
  visitCount: number;
  endpointType: string;
  percentageOfTotal: number;
}

export interface EndpointStats {
  totalEndpoints: number;
  totalVisits: number;
  averageVisitsPerEndpoint: number;
  endpointDetails: EndpointDetail[];
}

// Fetch endpoint stats
export const fetchEndpointStats = async (): Promise<EndpointStats> => {
  try {
    console.log('Fetching endpoint stats from:', `${API_BASE_URL}/endpoint-stats`);
    
    const response = await fetch(`${API_BASE_URL}/endpoint-stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
    });
    
    console.log('Endpoint stats response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Endpoint stats API Error Response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const endpointStats: EndpointStats = await response.json();
    console.log('Endpoint stats received:', endpointStats);
    
    return endpointStats;
  } catch (error) {
    console.error('Error fetching endpoint stats:', error);
    
    // Check if it's a CORS error
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('CORS Error: The API might not allow cross-origin requests');
      console.log('Using fallback endpoint stats data...');
    }
    
    // Return fallback data when API fails
    return {
      totalEndpoints: 15,
      totalVisits: 3,
      averageVisitsPerEndpoint: 0.2,
      endpointDetails: [
        {
          endpoint: "/api/search",
          method: "GET",
          visitCount: 3,
          endpointType: "Search",
          percentageOfTotal: 100
        },
        {
          endpoint: "/api/dashboard/comprehensive-attacks",
          method: "GET",
          visitCount: 0,
          endpointType: "Dashboard",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/dashboard/endpoint-stats",
          method: "GET",
          visitCount: 0,
          endpointType: "Dashboard",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/dashboard/unblock-ip",
          method: "POST",
          visitCount: 0,
          endpointType: "Security",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/login",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/verify-email",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/resend-verification",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/refresh-token",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/logout",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/forgot-password",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/auth/reset-password",
          method: "POST",
          visitCount: 0,
          endpointType: "Authentication",
          percentageOfTotal: 0
        },
        {
          endpoint: "/api/files/upload-profile-picture",
          method: "POST",
          visitCount: 0,
          endpointType: "File Management",
          percentageOfTotal: 0
        },
        {
          endpoint: "/",
          method: "GET",
          visitCount: 0,
          endpointType: "Root",
          percentageOfTotal: 0
        },
        {
          endpoint: "/swagger",
          method: "GET",
          visitCount: 0,
          endpointType: "Documentation",
          percentageOfTotal: 0
        },
        {
          endpoint: "/honeypot-tester.html",
          method: "GET",
          visitCount: 0,
          endpointType: "Testing",
          percentageOfTotal: 0
        }
      ]
    };
  }
};

// Fetch data from API
export const fetchAttacksData = async (): Promise<{
  attacks: Attack[];
  honeypotLinks: HoneypotLink[];
  stats: {
    totalAttacks: number;
    criticalAttacks: number;
    blockedAttacks: number;
    distinctCountries: number;
  };
}> => {
  try {
    console.log('Fetching data from:', `${API_BASE_URL}/comprehensive-attacks`);
    
    const response = await fetch(`${API_BASE_URL}/comprehensive-attacks`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      mode: 'cors', // Explicitly set CORS mode
      credentials: 'omit', // Don't send credentials to avoid CORS issues
      cache: 'no-cache', // Prevent caching issues
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const apiData: ApiResponse = await response.json();
    console.log('API Data received:', apiData);
    
    const transformedData = transformApiData(apiData);
    console.log('Transformed data:', transformedData);
    
    return transformedData;
  } catch (error) {
    console.error('Error fetching attacks data:', error);
    
    // Check if it's a CORS error
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('CORS Error: The API might not allow cross-origin requests from', window.location.origin);
      console.error('Please ensure your backend allows CORS requests from:', window.location.origin);
      console.log('Using fallback data instead...');
    }
    
    // Use fallback data when API fails
    console.log('Using fallback data with your real attack data...');
    const transformedData = transformApiData(fallbackApiData);
    console.log('Fallback transformed data:', transformedData);
    
    return transformedData;
  }
};

// Helper functions for statistics
export const getCountryStats = (attacks: Attack[]) => {
  const countryMap = new Map<string, number>();
  attacks.forEach(attack => {
    countryMap.set(attack.country, (countryMap.get(attack.country) || 0) + 1);
  });
  return Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count);
};

export const getUserAgentStats = (attacks: Attack[]) => {
  const stats = {
    browser: 0,
    bot: 0,
    tool: 0
  };
  
  attacks.forEach(attack => {
    const ua = attack.userAgent.toLowerCase();
    if (ua.includes('mozilla') || ua.includes('chrome') || ua.includes('firefox')) {
      stats.browser++;
    } else if (ua.includes('bot') || ua.includes('spider') || ua.includes('crawler')) {
      stats.bot++;
    } else {
      stats.tool++;
    }
  });
  
  return [
    { name: 'Browser', value: stats.browser },
    { name: 'Bot', value: stats.bot },
    { name: 'Hacking Tool', value: stats.tool }
  ];
};

export const getSeverityStats = (attacks: Attack[]) => {
  const severityMap = new Map<string, number>();
  attacks.forEach(attack => {
    severityMap.set(attack.severity, (severityMap.get(attack.severity) || 0) + 1);
  });
  return [
    { name: 'Critical', value: severityMap.get('critical') || 0, color: '#ef4444' },
    { name: 'High', value: severityMap.get('high') || 0, color: '#f97316' },
    { name: 'Medium', value: severityMap.get('medium') || 0, color: '#eab308' },
    { name: 'Low', value: severityMap.get('low') || 0, color: '#22c55e' }
  ];
};

export const getTimeSeriesData = (attacks: Attack[]) => {
  const hourlyMap = new Map<string, number>();
  
  attacks.forEach(attack => {
    const date = new Date(attack.timestamp);
    const hour = `${date.getHours()}:00`;
    hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
  });
  
  return Array.from(hourlyMap.entries())
    .map(([time, attacks]) => ({ time, attacks }))
    .sort((a, b) => a.time.localeCompare(b.time));
};

// =================================================================
// == Student Logins Interfaces
// =================================================================

export interface StudentLogin {
  studentId: string;
  loginType: 'student' | 'faculty' | 'blackboard';
  fingerprintHash: string;
  ip: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  pageUrl: string;
  time: string;
  isBlocked: boolean;
}

// =================================================================
// == Student Logins API Functions
// =================================================================

// Fetch student logins
export const fetchStudentLogins = async (): Promise<StudentLogin[]> => {
  try {
    console.log('Fetching student logins from:', `${API_BASE_URL}/student-logins`);
    
    const response = await fetch(`${API_BASE_URL}/student-logins`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: StudentLogin[] = await response.json();
    console.log('Student logins data received:', data);
    return data;
  } catch (error) {
    console.error('Error fetching student logins:', error);
    return [];
  }
};

// Fetch faculty logins
export const fetchFacultyLogins = async (): Promise<StudentLogin[]> => {
  try {
    console.log('Fetching faculty logins from:', `${API_BASE_URL}/faculty-logins`);
    
    const response = await fetch(`${API_BASE_URL}/faculty-logins`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: StudentLogin[] = await response.json();
    console.log('Faculty logins data received:', data);
    return data;
  } catch (error) {
    console.error('Error fetching faculty logins:', error);
    return [];
  }
};

// Fetch blackboard logins
export const fetchBlackboardLogins = async (): Promise<StudentLogin[]> => {
  try {
    console.log('Fetching blackboard logins from:', `${API_BASE_URL}/blackboard-logins`);
    
    const response = await fetch(`${API_BASE_URL}/blackboard-logins`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: StudentLogin[] = await response.json();
    console.log('Blackboard logins data received:', data);
    return data;
  } catch (error) {
    console.error('Error fetching blackboard logins:', error);
    return [];
  }
};
