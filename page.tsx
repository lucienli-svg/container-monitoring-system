
"use client";

import React, { useMemo, useState } from "react";

const today = "2026-03-19";

const initialContainers = [
  { id: 1, batch: "BHD6050", bl: "MEDUWG038666", container: "MSDU8399108", seq: 1, eta: "2026-02-08", freeDays: 45, freeUntil: "2026-03-24", plannedArrival: "", productionDate: "", shipLine: "MSC", demurrageRate: 170, customsChannel: "", invoiceDate: "", destination: "Rio Carlo", carrier: "恒运运输", truckNo: "", status: "at_port", demurrageDays: 0, demurrageTotal: 0, clearanceStatus: "待申报", returnProof: "" },
  { id: 2, batch: "BHD6050", bl: "MEDUWG038666", container: "MSNU7930138", seq: 2, eta: "2026-02-08", freeDays: 45, freeUntil: "2026-03-24", plannedArrival: "", productionDate: "", shipLine: "MSC", demurrageRate: 170, customsChannel: "绿色", invoiceDate: "", destination: "Rio Carlo", carrier: "安捷车队", truckNo: "", status: "customs", demurrageDays: 0, demurrageTotal: 0, clearanceStatus: "查验中", returnProof: "" },
  { id: 3, batch: "BHD6050", bl: "MEDUWG038666", container: "MSNU7259987", seq: 3, eta: "2026-02-08", freeDays: 45, freeUntil: "2026-03-24", plannedArrival: "", productionDate: "", shipLine: "MSC", demurrageRate: 170, customsChannel: "绿色", invoiceDate: "2026-02-12", destination: "Rio Carlo", carrier: "顺达运输", truckNo: "", status: "pickup_ready", demurrageDays: 0, demurrageTotal: 0, clearanceStatus: "已放行", returnProof: "" },
  { id: 4, batch: "BHD6051", bl: "OOLU889900", container: "OOLU1200471", seq: 1, eta: "2026-02-17", freeDays: 21, freeUntil: "2026-03-09", plannedArrival: "2026-03-20", productionDate: "2026-03-20", shipLine: "OOCL", demurrageRate: 180, customsChannel: "黄色", invoiceDate: "2026-02-20", destination: "Rio Carlo", carrier: "安捷车队", truckNo: "沪A3016", status: "transporting", demurrageDays: 10, demurrageTotal: 1800, clearanceStatus: "已放行", returnProof: "" },
  { id: 5, batch: "BHD6051", bl: "OOLU889900", container: "OOLU1200489", seq: 2, eta: "2026-02-17", freeDays: 21, freeUntil: "2026-03-09", plannedArrival: "2026-03-21", productionDate: "2026-03-21", shipLine: "OOCL", demurrageRate: 180, customsChannel: "黄色", invoiceDate: "2026-02-20", destination: "Rio Carlo", carrier: "安捷车队", truckNo: "沪A3017", status: "at_gate", demurrageDays: 10, demurrageTotal: 1800, clearanceStatus: "已放行", returnProof: "" },
  { id: 6, batch: "BHD6052", bl: "YMLU112233", container: "YMLU8811223", seq: 1, eta: "2026-03-01", freeDays: 14, freeUntil: "2026-03-14", plannedArrival: "2026-03-22", productionDate: "2026-03-22", shipLine: "YML", demurrageRate: 220, customsChannel: "绿色", invoiceDate: "2026-03-02", destination: "Rio Carlo", carrier: "恒运运输", truckNo: "沪A3018", status: "unloading", demurrageDays: 5, demurrageTotal: 1100, clearanceStatus: "已放行", returnProof: "" },
  { id: 7, batch: "BHD6052", bl: "YMLU112233", container: "YMLU8811224", seq: 2, eta: "2026-03-01", freeDays: 14, freeUntil: "2026-03-14", plannedArrival: "2026-03-22", productionDate: "2026-03-22", shipLine: "YML", demurrageRate: 220, customsChannel: "绿色", invoiceDate: "2026-03-02", destination: "Rio Carlo", carrier: "顺达运输", truckNo: "沪A3019", status: "completed", demurrageDays: 5, demurrageTotal: 1100, clearanceStatus: "已放行", returnProof: "return_ymlu8811224.png" },
];

const roles = [
  { value: "ordering", label: "订购" },
  { value: "customs", label: "关务" },
  { value: "carrier", label: "运输公司" },
  { value: "guard", label: "门卫" },
  { value: "warehouse", label: "内物流" },
];

const statusMeta: Record<string, { label: string; color: string }> = {
  at_port: { label: "港口待处理", color: "#64748b" },
  customs: { label: "清关中", color: "#d97706" },
  invoice_pending: { label: "待运输发票", color: "#ea580c" },
  pickup_ready: { label: "可提箱", color: "#059669" },
  transporting: { label: "运输中", color: "#0284c7" },
  at_gate: { label: "已到门口", color: "#7c3aed" },
  queued: { label: "待卸货", color: "#c026d3" },
  unloading: { label: "卸货中", color: "#f97316" },
  unloaded: { label: "已卸货", color: "#65a30d" },
  returning: { label: "还箱中", color: "#0891b2" },
  completed: { label: "已还箱", color: "#16a34a" },
};

const transportStatusMap: Record<string, string> = {
  pickup_ready: "待派车",
  transporting: "运输中",
  at_gate: "到门口",
  queued: "排队待卸",
  unloading: "卸货中",
  unloaded: "待还箱",
  returning: "还箱中",
  completed: "已还箱",
};

const EMPTY_FORM = {
  batch: "",
  bl: "",
  container: "",
  seq: "",
  eta: "",
  freeDays: 14,
  plannedArrival: "",
  shipLine: "",
  demurrageRate: 180,
  customsChannel: "",
  destination: "Rio Carlo",
  carrier: "顺达运输",
};

const usdCurrency = (n: number) =>
  `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

function daysBetween(a: string, b: string) {
  if (!a || !b) return 0;
  const one = new Date(a);
  const two = new Date(b);
  if (Number.isNaN(one.getTime()) || Number.isNaN(two.getTime())) return 0;
  return Math.round((two.getTime() - one.getTime()) / (1000 * 60 * 60 * 24));
}

function buildContainerRecord(row: any, rowIndex: number, baseCount = 0) {
  const eta = row.eta || "";
  const plannedArrival = row.plannedArrival || "";
  const freeDays = Number(row.freeDays || 14);
  const demurrageRate = Number(row.demurrageRate || 180);
  const seq = Number(row.seq || baseCount + rowIndex + 1);
  const freeUntilDate = eta ? new Date(eta) : new Date(today);
  freeUntilDate.setDate(freeUntilDate.getDate() + freeDays - 1);
  const freeUntil = freeUntilDate.toISOString().slice(0, 10);
  const overdueDays = Math.max(daysBetween(freeUntil, today), 0);

  return {
    id: Date.now() + rowIndex,
    batch: row.batch || "",
    bl: row.bl || "",
    container: row.container || "",
    seq,
    eta,
    freeDays,
    freeUntil,
    plannedArrival,
    productionDate: row.productionDate || plannedArrival || "",
    shipLine: row.shipLine || "",
    demurrageRate,
    customsChannel: row.customsChannel || "",
    invoiceDate: row.invoiceDate || "",
    destination: row.destination || "Rio Carlo",
    carrier: row.carrier || "顺达运输",
    truckNo: "",
    status: row.invoiceDate ? "pickup_ready" : row.customsChannel ? "invoice_pending" : "at_port",
    demurrageDays: overdueDays,
    demurrageTotal: overdueDays * demurrageRate,
    clearanceStatus: row.clearanceStatus || "待申报",
    returnProof: "",
  };
}

function parseBulkImport(text: string, existingCount = 0) {
  const normalized = text.trim();
  if (!normalized) return { imported: [], errors: ["请先粘贴或上传批量导入数据。"] };

  const lines = normalized.split(/\r?\n/).filter((line) => line.trim());
  const rows = lines.map((line) => line.split(/\t|,/).map((cell) => cell.trim()));
  const firstRow = rows[0] || [];
  const headerText = firstRow.join("|").toLowerCase();
  const hasHeader = ["批次", "提单", "集装箱号", "batch", "bl", "container"].some((key) =>
    headerText.includes(String(key).toLowerCase())
  );
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const imported: any[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();

  dataRows.forEach((cols, index) => {
    const lineNo = hasHeader ? index + 2 : index + 1;
    const row = {
      batch: cols[0],
      bl: cols[1],
      container: cols[2],
      seq: cols[3],
      eta: cols[4],
      freeDays: cols[5],
      plannedArrival: cols[6],
      shipLine: cols[7],
      demurrageRate: cols[8],
      customsChannel: cols[9],
      destination: cols[10],
      carrier: cols[11],
    };

    if (!row.batch || !row.bl || !row.container) {
      errors.push(`第 ${lineNo} 行缺少必填字段：批次 / 提单 / 集装箱号。`);
      return;
    }
    if (seen.has(row.container)) {
      errors.push(`第 ${lineNo} 行集装箱号重复：${row.container}`);
      return;
    }
    seen.add(row.container);
    imported.push(buildContainerRecord(row, index, existingCount));
  });

  return { imported, errors };
}

function Badge({ status }: { status: string }) {
  const meta = statusMeta[status] || { label: status, color: "#475569" };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: 999,
        background: `${meta.color}18`,
        color: meta.color,
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {meta.label}
    </span>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="card">{children}</div>;
}

export default function Page() {
  const [role, setRole] = useState("ordering");
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [containers, setContainers] = useState(initialContainers);
  const [notes, setNotes] = useState([
    { id: 1, department: "系统", text: "订购先维护船到港基础信息，关务维护清关信息。" },
    { id: 2, department: "系统", text: "运输发票完成后，箱状态变更为可提箱。" },
    { id: 3, department: "系统", text: "订购根据生产计划批量维护到箱计划。" },
  ]);
  const [newContainer, setNewContainer] = useState<any>(EMPTY_FORM);
  const [mainTab, setMainTab] = useState("port");
  const [bulkText, setBulkText] = useState("");
  const [bulkResult, setBulkResult] = useState<{ imported: number; errors: string[] }>({ imported: 0, errors: [] });
  const [showAdd, setShowAdd] = useState(false);
  const [showBulk, setShowBulk] = useState(false);

  const filtered = useMemo(
    () =>
      containers.filter((c) => {
        const matchKeyword =
          !keyword ||
          [c.batch, c.bl, c.container, c.shipLine, c.destination, c.carrier]
            .join(" ")
            .toLowerCase()
            .includes(keyword.toLowerCase());
        const matchStatus = statusFilter === "all" || c.status === statusFilter;
        return matchKeyword && matchStatus;
      }),
    [containers, keyword, statusFilter]
  );

  const queue = useMemo(
    () =>
      containers
        .filter((c) => ["at_gate", "queued", "unloading"].includes(c.status))
        .sort(
          (a, b) =>
            new Date(a.plannedArrival || today).getTime() - new Date(b.plannedArrival || today).getTime() || a.seq - b.seq
        )
        .map((c, index) => ({ ...c, queueNo: index + 1 })),
    [containers]
  );

  const transportPlan = useMemo(
    () =>
      containers
        .filter((c) =>
          ["pickup_ready", "transporting", "at_gate", "queued", "unloading", "unloaded", "returning", "completed"].includes(
            c.status
          )
        )
        .sort(
          (a, b) =>
            new Date(a.plannedArrival || today).getTime() - new Date(b.plannedArrival || today).getTime() || a.seq - b.seq
        ),
    [containers]
  );

  const portContainers = filtered.filter((c) => ["at_port", "customs", "invoice_pending", "pickup_ready"].includes(c.status));
  const factoryContainers = containers.filter((c) =>
    ["pickup_ready", "transporting", "at_gate", "queued", "unloading", "unloaded", "returning", "completed"].includes(c.status)
  );

  const updateContainer = (id: number, patch: any) =>
    setContainers((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const addLog = (department: string, text: string) =>
    setNotes((prev) => [{ id: Date.now(), department, text }, ...prev].slice(0, 8));

  const handleCustomsComplete = (container: any) => {
    const nextStatus = container.invoiceDate ? "pickup_ready" : "invoice_pending";
    updateContainer(container.id, { status: nextStatus, clearanceStatus: "已放行" });
    addLog("关务", `${container.container} 清关完成，${nextStatus === "pickup_ready" ? "已变更为可提箱" : "等待运输发票完成"}。`);
  };

  const handleInvoiceComplete = (container: any) => {
    updateContainer(container.id, { invoiceDate: today, status: "pickup_ready" });
    addLog("订购", `${container.container} 运输发票已完成，状态变更为可提箱。`);
  };

  const handleAction = (container: any) => {
    if (role === "carrier") {
      if (container.status === "pickup_ready") {
        updateContainer(container.id, { status: "transporting", truckNo: container.truckNo || `沪A${3500 + container.id}` });
        addLog("运输公司", `${container.container} 已接单并发车。`);
        return;
      }
      if (container.status === "unloaded") {
        updateContainer(container.id, { status: "returning", returnProof: container.returnProof || `return_${container.container}.jpg` });
        addLog("运输公司", `${container.container} 已发起还箱。`);
        return;
      }
      if (container.status === "returning") {
        updateContainer(container.id, { status: "completed" });
        addLog("运输公司", `${container.container} 已完成还箱闭环。`);
        return;
      }
    }
    if (role === "guard") {
      updateContainer(container.id, { status: "at_gate" });
      addLog("门卫", `${container.container} 已到门口，系统将进入卸货排队。`);
      return;
    }
    if (role === "warehouse") {
      if (["at_gate", "queued"].includes(container.status)) {
        updateContainer(container.id, { status: "unloading" });
        addLog("内物流", `${container.container} 已呼叫至卸货口。`);
        return;
      }
      if (container.status === "unloading") {
        updateContainer(container.id, { status: "unloaded" });
        addLog("内物流", `${container.container} 已卸货完成，系统自动释放下一箱。`);
      }
    }
  };

  const addContainer = () => {
    if (!newContainer.batch || !newContainer.bl || !newContainer.container) return;
    const created = buildContainerRecord(newContainer, 0, containers.length);
    setContainers((prev) => [created, ...prev]);
    setNewContainer(EMPTY_FORM);
    setShowAdd(false);
    addLog("订购", `${created.container} 已建档进入港口管理。`);
  };

  const handleBulkImport = () => {
    const parsed = parseBulkImport(bulkText, containers.length);
    if (parsed.imported.length > 0) {
      setContainers((prev) => [...parsed.imported, ...prev]);
      addLog("订购", `已批量导入 ${parsed.imported.length} 个到港集装箱。`);
    }
    setBulkResult({ imported: parsed.imported.length, errors: parsed.errors });
    if (parsed.imported.length > 0 && parsed.errors.length === 0) {
      setBulkText("");
      setShowBulk(false);
    }
  };

  const handleTemplateDownload = () => {
    const header = "批次,提单,集装箱号,序号,到港时间,免费用箱期,到箱计划,船公司,滞箱费(USD/天),清关通道,到货地点,运输公司\n";
    const sample = "BHD7001,MEDU123456,MSDU1234567,1,2026-03-20,14,,MSC,180,,Rio Carlo,顺达运输\n";
    const blob = new Blob([header + sample], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "集装箱导入模板.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className="page">
      <div className="hero">
        <div className="hero-title">🚚 集装箱管理系统</div>
        <div className="hero-subtitle">测试版：到港基础信息 → 清关 → 运输发票 → 可提箱 → 到箱计划 → 到厂管理</div>
      </div>

      <div className="tabs">
        {[
          ["port", "港口集装箱管理"],
          ["factory", "工厂到货管控"],
          ["master", "基础数据维护"],
        ].map(([value, label]) => (
          <button key={value} className={mainTab === value ? "tab active" : "tab"} onClick={() => setMainTab(value)}>
            {label}
          </button>
        ))}
      </div>

      {mainTab === "port" && (
        <section className="section">
          <div className="grid4">
            <Card><div className="kpi-title">港口在管箱量</div><div className="kpi-value">{portContainers.length}</div></Card>
            <Card><div className="kpi-title">清关/待发票</div><div className="kpi-value">{containers.filter((c) => ["customs", "invoice_pending"].includes(c.status)).length}</div></Card>
            <Card><div className="kpi-title">可提箱</div><div className="kpi-value">{containers.filter((c) => c.status === "pickup_ready").length}</div></Card>
            <Card><div className="kpi-title">预计滞箱费(USD)</div><div className="kpi-value">{usdCurrency(containers.reduce((sum, c) => sum + Number(c.demurrageTotal || 0), 0))}</div></Card>
          </div>

          <div className="gridMain">
            <div className="colMain">
              <Card>
                <div className="card-title">港口集装箱管理</div>
                <div className="toolbar">
                  <input className="input flex1" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索批次 / 提单 / 箱号 / 船公司 / 运输商" />
                  <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">全部状态</option>
                    {Object.entries(statusMeta).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
                  </select>
                  <button className="btn primary" onClick={() => setShowAdd(true)}>新增集装箱</button>
                  <button className="btn" onClick={() => setShowBulk(true)}>批量导入</button>
                </div>

                <div className="tableWrap">
                  <table>
                    <thead>
                      <tr>
                        {["批次", "提单", "集装箱号", "ETA", "免箱到期", "到箱计划", "船公司", "清关通道", "清关状态", "当前状态", "滞箱费(USD)"].map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {portContainers.map((c) => (
                        <tr key={c.id}>
                          <td>{c.batch}</td>
                          <td>{c.bl}</td>
                          <td><strong>{c.container}</strong></td>
                          <td>{c.eta}</td>
                          <td>{c.freeUntil}</td>
                          <td>{c.plannedArrival || "待维护"}</td>
                          <td>{c.shipLine}</td>
                          <td>{c.customsChannel || "待维护"}</td>
                          <td>{c.clearanceStatus}</td>
                          <td><Badge status={c.status} /></td>
                          <td className="money">{usdCurrency(c.demurrageTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            <div className="colSide">
              <Card>
                <div className="card-title">港口清关/发票处理</div>
                <div className="stack">
                  {containers
                    .filter((c) => ["at_port", "customs", "invoice_pending", "pickup_ready"].includes(c.status))
                    .slice(0, 6)
                    .map((c) => (
                      <div className="itemBox" key={c.id}>
                        <div className="rowBetween">
                          <div><strong>{c.container}</strong></div>
                          <Badge status={c.status} />
                        </div>
                        <div className="muted">{c.batch} · {c.shipLine} · {c.customsChannel || "待维护通道"}</div>
                        <div className="muted">清关状态：{c.clearanceStatus}</div>
                        <div className="muted">运输发票：{c.invoiceDate || "未完成"}</div>
                        <div className="muted">免箱到期：{c.freeUntil}</div>
                        <div className="row">
                          <button className="btn primary flex1" disabled={role !== "customs" || !["at_port", "customs"].includes(c.status)} onClick={() => handleCustomsComplete(c)}>关务清关完成</button>
                          <button className="btn flex1" disabled={role !== "ordering" || c.status !== "invoice_pending"} onClick={() => handleInvoiceComplete(c)}>维护运输发票</button>
                        </div>
                      </div>
                    ))}
                </div>
              </Card>

              <Card>
                <div className="card-title">协同动态</div>
                <div className="stack">
                  {notes.map((n) => (
                    <div key={n.id} className="note">
                      <div className="muted">{n.department}</div>
                      <div>{n.text}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>
      )}

      {mainTab === "factory" && (
        <section className="section">
          <div className="grid4">
            <Card><div className="kpi-title">到厂管控箱量</div><div className="kpi-value">{factoryContainers.length}</div></Card>
            <Card><div className="kpi-title">可提箱</div><div className="kpi-value">{containers.filter((c) => c.status === "pickup_ready").length}</div></Card>
            <Card><div className="kpi-title">运输中/到门</div><div className="kpi-value">{containers.filter((c) => ["transporting", "at_gate"].includes(c.status)).length}</div></Card>
            <Card><div className="kpi-title">待卸/卸货中</div><div className="kpi-value">{containers.filter((c) => ["queued", "unloading"].includes(c.status)).length}</div></Card>
          </div>

          <div className="grid3">
            <Card>
              <div className="card-title">可提箱/运输计划板</div>
              <div className="stack">
                {transportPlan.slice(0, 8).map((c) => (
                  <div key={c.id} className="itemBox">
                    <div className="rowBetween"><strong>{c.container}</strong><Badge status={c.status} /></div>
                    <div className="muted">批次 {c.batch} · 到箱计划 {c.plannedArrival || "待订购维护"}</div>
                    <div className="muted">运输商：{c.carrier} · 车牌：{c.truckNo || "待分配"}</div>
                    <button className="btn primary full" disabled={role !== "carrier" || !["pickup_ready", "unloaded", "returning"].includes(c.status)} onClick={() => handleAction(c)}>
                      {c.status === "pickup_ready" ? "运输公司接单" : c.status === "unloaded" ? "发起还箱" : c.status === "returning" ? "确认还箱" : "待操作"}
                    </button>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="card-title">门卫到厂确认</div>
              <div className="stack">
                {containers.filter((c) => ["transporting", "pickup_ready", "at_gate"].includes(c.status)).slice(0, 8).map((c) => (
                  <div key={c.id} className="rowBetween itemBox">
                    <div>
                      <div><strong>{c.container}</strong></div>
                      <div className="muted">车牌 {c.truckNo || "待派车"} · {c.carrier}</div>
                    </div>
                    <button className="btn primary" disabled={role !== "guard" || c.status === "at_gate"} onClick={() => handleAction(c)}>
                      {c.status === "at_gate" ? "已到门口" : "确认到门口"}
                    </button>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="card-title">自动卸货队列</div>
              <div className="stack">
                {queue.map((c) => (
                  <div key={c.id} className="itemBox">
                    <div className="rowBetween">
                      <div><strong>#{c.queueNo} · {c.container}</strong><div className="muted">计划顺位 {c.seq} · 到箱计划 {c.plannedArrival}</div></div>
                      <Badge status={c.status} />
                    </div>
                    <div className="row">
                      <button className="btn primary" disabled={role !== "warehouse" || !["at_gate", "queued"].includes(c.status)} onClick={() => handleAction(c)}>呼叫到卸货口</button>
                      <button className="btn" disabled={role !== "warehouse" || c.status !== "unloading"} onClick={() => handleAction(c)}>确认卸货完成</button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <div className="card-title">到厂闭环与还箱管理</div>
            <div className="stack">
              {factoryContainers.slice(0, 10).map((c) => (
                <div key={c.id} className="closingRow">
                  <div><strong>{c.container}</strong><div className="muted">运输商 {c.carrier} · 到货地点 {c.destination} · 到箱计划 {c.plannedArrival || "待维护"}</div></div>
                  <div>状态：{statusMeta[c.status]?.label}<br />凭证：{c.returnProof || "未上传"}</div>
                  <div>运输状态：{transportStatusMap[c.status] || "未启动"}<br />还箱建议：{c.status === "unloaded" ? "应尽快安排还箱" : c.status === "returning" ? "等待确认" : c.status === "completed" ? "闭环完成" : "运输/卸货处理中"}</div>
                  <button className="btn primary" disabled={role !== "carrier" || !["unloaded", "returning"].includes(c.status)} onClick={() => handleAction(c)}>
                    {c.status === "unloaded" ? "上传还箱并提交" : c.status === "returning" ? "确认已还箱" : "查看状态"}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {mainTab === "master" && (
        <section className="section">
          <div className="grid2">
            <Card>
              <div className="card-title">基础参数</div>
              <div className="stack">
                <label>当前角色</label>
                <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
                  {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <div className="note">当前页面用于维护角色、基础资料和系统规则。按你的业务：订购先维护船到港基础信息；关务维护清关通道与清关状态；运输发票完成后系统变更为可提箱；订购再根据生产计划批量维护到箱计划。</div>
              </div>
            </Card>
            <Card>
              <div className="card-title">业务规则说明</div>
              <div className="stack">
                <div className="note">1. 船到港后先维护：批次、提单号、集装箱号、到港时间、免费用箱期、滞箱费（USD）、船公司等基础信息。</div>
                <div className="note">2. 关务根据实际进度维护：清关通道、清关状态。</div>
                <div className="note">3. 完成运输发票后，集装箱状态变更为“可提箱”。</div>
                <div className="note">4. 订购再根据生产计划批量维护到箱计划，运输公司基于“可提箱 + 到箱计划”执行运输。</div>
              </div>
            </Card>
          </div>
        </section>
      )}

      {showAdd && (
        <div className="modalBackdrop" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>新增到港基础信息</h3>
            <div className="formGrid">
              {[["批次", "batch"], ["提单", "bl"], ["集装箱号", "container"], ["序号", "seq"], ["到港时间", "eta"], ["免费用箱期", "freeDays"], ["到箱计划", "plannedArrival"], ["船公司", "shipLine"], ["滞箱费(USD/天)", "demurrageRate"], ["清关通道", "customsChannel"], ["到货地点", "destination"], ["运输公司", "carrier"]].map(([label, key]) => (
                <div key={key}>
                  <label>{label}</label>
                  <input className="input" value={newContainer[key as keyof typeof newContainer]} onChange={(e) => setNewContainer((prev: any) => ({ ...prev, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div className="rowEnd">
              <button className="btn" onClick={() => setShowAdd(false)}>取消</button>
              <button className="btn primary" onClick={addContainer}>保存并进入港口管理</button>
            </div>
          </div>
        </div>
      )}

      {showBulk && (
        <div className="modalBackdrop" onClick={() => setShowBulk(false)}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <h3>批量导入到港基础信息</h3>
            <div className="note">导入字段对应船到港后的基础信息：批次、提单号、集装箱号、到港时间、免费用箱期、滞箱费（美元）、船公司等。到箱计划可以后续批量维护。</div>
            <div className="row">
              <button className="btn" onClick={handleTemplateDownload}>下载Excel模板</button>
              <label className="btn" style={{ cursor: "pointer" }}>
                选择CSV文件
                <input
                  type="file"
                  accept=".csv"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (evt) => setBulkText(String(evt.target?.result || ""));
                    reader.readAsText(file, "utf-8");
                  }}
                />
              </label>
            </div>
            <textarea className="textarea" value={bulkText} onChange={(e) => setBulkText(e.target.value)} />
            <div className="row">
              <button className="btn primary" onClick={handleBulkImport}>确认导入</button>
              {bulkResult.imported > 0 && <div style={{ color: "#15803d" }}>成功导入 {bulkResult.imported} 条数据</div>}
            </div>
            {bulkResult.errors.length > 0 && (
              <div className="errorBox">
                {bulkResult.errors.map((error, index) => <div key={index}>{error}</div>)}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
