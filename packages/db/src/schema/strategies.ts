import { relations, sql } from "drizzle-orm";
import {
	index,
	integer,
	real,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth";

/**
 * Strategy types supported by AlphaForge.
 * - algorithmic: Pure technical indicators (RSI, MACD, etc.)
 * - llm: LLM-based signal generation from market data + news
 * - hybrid: Algorithmic signals filtered/confirmed by LLM
 */
export type StrategyType = "algorithmic" | "llm" | "hybrid";

/**
 * Strategies — the core entity. Each strategy has a type, configuration,
 * and optionally code (for algo) or a prompt (for LLM-based).
 */
export const strategy = sqliteTable(
	"strategy",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		description: text("description"),
		type: text("type").notNull().$type<StrategyType>(), // algorithmic | llm | hybrid
		/** JSON-serialized strategy configuration (indicators, thresholds, etc.) */
		config: text("config").notNull().default("{}"),
		/** For algorithmic strategies: the code/logic definition (JSON DSL or similar) */
		code: text("code"),
		/** For LLM strategies: the prompt template */
		prompt: text("prompt"),
		/** Comma-separated list of symbols this strategy targets */
		symbols: text("symbols").notNull().default(""),
		/** Timeframe for the strategy (e.g., "1m", "5m", "1h", "1d") */
		timeframe: text("timeframe").notNull().default("1d"),
		isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("strategy_userId_idx").on(table.userId),
		index("strategy_type_idx").on(table.type),
	]
);

export const strategyRelations = relations(strategy, ({ one, many }) => ({
	user: one(user, {
		fields: [strategy.userId],
		references: [user.id],
	}),
	backtests: many(backtest),
	trades: many(trade),
}));

/**
 * Backtests — run a strategy against historical data and store results.
 */
export const backtest = sqliteTable(
	"backtest",
	{
		id: text("id").primaryKey(),
		strategyId: text("strategy_id")
			.notNull()
			.references(() => strategy.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		/** Symbol being backtested */
		symbol: text("symbol").notNull(),
		/** Start of the backtest period */
		startDate: integer("start_date", { mode: "timestamp_ms" }).notNull(),
		/** End of the backtest period */
		endDate: integer("end_date", { mode: "timestamp_ms" }).notNull(),
		/** Initial cash balance */
		initialCapital: real("initial_capital").notNull().default(10_000),
		/** Final portfolio value */
		finalValue: real("final_value"),
		/** Total return as a decimal (e.g., 0.15 = 15%) */
		totalReturn: real("total_return"),
		/** Annualized Sharpe ratio */
		sharpeRatio: real("sharpe_ratio"),
		/** Maximum drawdown as a decimal */
		maxDrawdown: real("max_drawdown"),
		/** Win rate as a decimal (0-1) */
		winRate: real("win_rate"),
		/** Total number of trades */
		totalTrades: integer("total_trades"),
		/** JSON blob with full results (equity curve, etc.) */
		results: text("results"),
		status: text("status")
			.notNull()
			.$type<"pending" | "running" | "completed" | "failed">()
			.default("pending"),
		errorMessage: text("error_message"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull(),
		completedAt: integer("completed_at", { mode: "timestamp_ms" }),
	},
	(table) => [
		index("backtest_strategyId_idx").on(table.strategyId),
		index("backtest_userId_idx").on(table.userId),
		index("backtest_status_idx").on(table.status),
	]
);

export const backtestRelations = relations(backtest, ({ one, many }) => ({
	strategy: one(strategy, {
		fields: [backtest.strategyId],
		references: [strategy.id],
	}),
	user: one(user, {
		fields: [backtest.userId],
		references: [user.id],
	}),
	trades: many(trade),
}));

/**
 * Trades — individual simulated trade log entries.
 */
export const trade = sqliteTable(
	"trade",
	{
		id: text("id").primaryKey(),
		strategyId: text("strategy_id")
			.notNull()
			.references(() => strategy.id, { onDelete: "cascade" }),
		backtestId: text("backtest_id").references(() => backtest.id, {
			onDelete: "cascade",
		}),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		symbol: text("symbol").notNull(),
		side: text("side").notNull().$type<"buy" | "sell">(),
		quantity: real("quantity").notNull(),
		/** The price at which the order was requested */
		requestedPrice: real("requested_price").notNull(),
		/** The actual fill price (after slippage) */
		filledPrice: real("filled_price").notNull(),
		/** Slippage amount */
		slippage: real("slippage").default(0),
		/** Commission/fee paid */
		commission: real("commission").default(0),
		/** Realized P&L for this trade (set when position is closed) */
		realizedPnl: real("realized_pnl"),
		/** Signal that triggered this trade (e.g., "RSI oversold", "LLM buy signal") */
		signal: text("signal"),
		/** JSON blob with additional trade metadata */
		metadata: text("metadata"),
		executedAt: integer("executed_at", { mode: "timestamp_ms" }).notNull(),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull(),
	},
	(table) => [
		index("trade_strategyId_idx").on(table.strategyId),
		index("trade_backtestId_idx").on(table.backtestId),
		index("trade_userId_idx").on(table.userId),
		index("trade_symbol_idx").on(table.symbol),
		index("trade_executedAt_idx").on(table.executedAt),
	]
);

export const tradeRelations = relations(trade, ({ one }) => ({
	strategy: one(strategy, {
		fields: [trade.strategyId],
		references: [strategy.id],
	}),
	backtest: one(backtest, {
		fields: [trade.backtestId],
		references: [backtest.id],
	}),
	user: one(user, {
		fields: [trade.userId],
		references: [user.id],
	}),
}));

/**
 * Portfolio — tracks positions, cash, and total value per user.
 * Each user has one portfolio for paper trading.
 */
export const portfolio = sqliteTable(
	"portfolio",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.unique()
			.references(() => user.id, { onDelete: "cascade" }),
		/** Available cash balance */
		cash: real("cash").notNull().default(100_000),
		/** Total portfolio value (cash + positions) */
		totalValue: real("total_value").notNull().default(100_000),
		/** JSON blob with portfolio-level metadata */
		metadata: text("metadata"),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.$onUpdate(() => new Date())
			.notNull(),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull(),
	},
	(table) => [index("portfolio_userId_idx").on(table.userId)]
);

export const portfolioRelations = relations(portfolio, ({ one, many }) => ({
	user: one(user, {
		fields: [portfolio.userId],
		references: [user.id],
	}),
	positions: many(position),
}));

/**
 * Positions — individual holdings within a portfolio.
 */
export const position = sqliteTable(
	"position",
	{
		id: text("id").primaryKey(),
		portfolioId: text("portfolio_id")
			.notNull()
			.references(() => portfolio.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		symbol: text("symbol").notNull(),
		quantity: real("quantity").notNull(),
		averageCost: real("average_cost").notNull(),
		currentPrice: real("current_price"),
		/** Unrealized P&L */
		unrealizedPnl: real("unrealized_pnl"),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.$onUpdate(() => new Date())
			.notNull(),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull(),
	},
	(table) => [
		index("position_portfolioId_idx").on(table.portfolioId),
		index("position_userId_idx").on(table.userId),
		index("position_symbol_idx").on(table.symbol),
	]
);

export const positionRelations = relations(position, ({ one }) => ({
	portfolio: one(portfolio, {
		fields: [position.portfolioId],
		references: [portfolio.id],
	}),
	user: one(user, {
		fields: [position.userId],
		references: [user.id],
	}),
}));

/**
 * Market data — OHLCV candles stored for backtesting.
 */
export const marketData = sqliteTable(
	"market_data",
	{
		id: text("id").primaryKey(),
		symbol: text("symbol").notNull(),
		timeframe: text("timeframe").notNull(), // "1m", "5m", "1h", "1d"
		timestamp: integer("timestamp", { mode: "timestamp_ms" }).notNull(),
		open: real("open").notNull(),
		high: real("high").notNull(),
		low: real("low").notNull(),
		close: real("close").notNull(),
		volume: real("volume").notNull(),
	},
	(table) => [
		index("marketdata_symbol_timeframe_idx").on(table.symbol, table.timeframe),
		index("marketdata_timestamp_idx").on(table.timestamp),
		index("marketdata_symbol_timestamp_idx").on(table.symbol, table.timestamp),
	]
);
