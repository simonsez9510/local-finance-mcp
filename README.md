# local-finance-mcp

An MCP server that lets AI agents read Korean local government finance data from 지방재정365 (lofin365.go.kr), the Ministry of the Interior and Safety's public finance portal.

## Why this matters

Korea's local governments publish their budgets, spending and fiscal indicators through 지방재정365, but the data sits behind ten separate Open APIs that AI agents cannot use directly. This server exposes them through MCP, so an agent can compare a city's spending by sector, fiscal independence, subsidies and contracts in one conversation, and check its settlement figures against the fiscal crisis criteria in the Local Finance Act Enforcement Decree (Article 65-3).

It is the local-finance piece of a set of Korean public-data MCP servers we maintain, alongside [election-mcp](https://github.com/simonsez9510/election-mcp) (National Election Commission) and [kosis-mcp](https://github.com/simonsez9510/kosis-mcp) (national statistics). We use it in our own policy research at the Local Autonomy Innovation Research Institute (지방자치혁신연구원).

## Tools

| Tool | What it returns |
|---|---|
| `search_local_gov` | Local government code lookup by name |
| `get_budget` | Link to where the government's budget document is posted (no amounts) |
| `get_revenue_expense` | Link to revenue and expenditure reports (no amounts) |
| `get_expense_by_sector` | Settled expenditure by sector |
| `get_expense_by_project` | Expenditure by individual project |
| `get_fiscal_independence` | Fiscal independence ratio (own revenue / budget) |
| `get_fiscal_autonomy` | Fiscal autonomy ratio (autonomous revenue / budget) |
| `get_fiscal_disclosure` | Link to the semiannual fiscal disclosure (no figures) |
| `get_local_subsidy` | Local subsidy totals and ratios |
| `get_grant_incentive` | Local shared tax incentives |
| `get_contract_status` | Daily contract records |
| `get_fiscal_profile` | Indicators from the National Assembly Budget Office's 2026 local finance report, with rank and average within the same government type |
| `check_fiscal_crisis_indicators` | Settlement figures checked against the fiscal crisis and caution criteria |

Tool descriptions and messages are in Korean.

## Setup

Get an API key from [lofin365.go.kr](https://www.lofin365.go.kr), then:

```bash
npm install
npm run build
```

Add the server to your MCP client, for example Claude Code:

```json
{
  "mcpServers": {
    "local-finance": {
      "command": "node",
      "args": ["/path/to/local-finance-mcp/build/index.js"],
      "env": { "LOFIN365_API_KEY": "your-key" }
    }
  }
}
```

Run the tests with `npm test`.

## 한국어 안내

지방재정365 Open API를 MCP로 제공하는 서버입니다. 예산·세출·재정자립도·재정자주도·지방보조금·계약 현황과 재정위기 지표 점검 등 13개 도구가 있습니다. 인증키는 지방재정365에서 발급받아 `LOFIN365_API_KEY` 환경변수에 넣습니다.

## License

MIT
