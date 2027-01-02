import * as Sentry from '@sentry/browser';

// v10 送出網址時會過濾的參數名稱，沿用同一份清單
const IP_AND_USER_KEYS = ['forwarded', '-ip', 'remote-', 'via', '-user'];

Sentry.init({
  dsn: 'https://2a33985c93b5f0a599d57cd1cd778754@o4511070098161664.ingest.us.sentry.io/4511070100586496',
  environment: import.meta.env.PROD ? 'production' : 'development',
  // 只在 production 啟用
  enabled: import.meta.env.PROD,
  // 取樣率：100% 錯誤都送
  sampleRate: 1.0,
  // 忽略已知的非關鍵錯誤
  ignoreErrors: ['ResizeObserver loop', 'Non-Error promise rejection'],
  // v11 起沒列出的類別預設都會收集，所以逐項寫明，不超過 v10 的範圍。
  // satisfies 讓 SDK 新增類別時型別檢查失敗，由我們決定要不要收集。
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: { allow: ['User-Agent', 'Referer'] }, response: false },
    httpBodies: [],
    urlQueryParams: { deny: IP_AND_USER_KEYS },
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    hostName: false,
    stackFrameVariables: false,
    frameContextLines: 7,
  } satisfies Sentry.ExhaustiveDataCollection,
});

export default Sentry;
