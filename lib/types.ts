export interface Corp {
  corp_code: string;
  corp_name: string;
  corp_eng_name: string;
  stock_code: string;
}

export type ReportCode = '11011' | '11012' | '11013' | '11014';
export type FsDiv = 'CFS' | 'OFS';

export interface FinancialItem {
  rcept_no: string;
  reprt_code: ReportCode;
  bsns_year: string;
  corp_code: string;
  stock_code: string;
  fs_div: FsDiv;
  fs_nm: string;
  sj_div: 'BS' | 'IS';
  sj_nm: string;
  account_nm: string;
  thstrm_nm: string;
  thstrm_dt: string;
  thstrm_amount: string;
  thstrm_add_amount?: string;
  frmtrm_nm: string;
  frmtrm_dt: string;
  frmtrm_amount: string;
  frmtrm_add_amount?: string;
  bfefrmtrm_nm?: string;
  bfefrmtrm_dt?: string;
  bfefrmtrm_amount?: string;
  ord: string;
  currency: string;
}

export interface FinancialResponse {
  status: string;
  message: string;
  list?: FinancialItem[];
}

export interface ChartDataPoint {
  name: string;
  당기: number;
  전기: number;
  전전기?: number;
}

export interface AnalyzeRequest {
  companyName: string;
  bsns_year: string;
  reprt_code: ReportCode;
  fsDiv: FsDiv;
  items: FinancialItem[];
}
