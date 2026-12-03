import { useState } from "react";
import { LoaderCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { ModelChannel } from "@infinite-canvas/shared/channels";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Input } from "@infinite-canvas/plugin-sdk/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@infinite-canvas/plugin-sdk/ui/select";

import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@workbench/components/ui/sheet";
import { workbenchMessageOptions } from "@workbench/components/ui/sonner";
import { createModelGroup } from "@workbench/stores/use-config-store";
import { ChannelEditorPanel } from "./channel-editor-panel";
import { ChannelRemoveConfirmation } from "./channel-remove-confirmation";
import styles from "./app-config-modal.module.css";
import "./config-network.css";

type Props = {
    channel: ModelChannel;
    groupId?: string;
    isNew: boolean;
    trigger: HTMLElement | null;
    saving: boolean;
    signal: AbortSignal;
    onClose: () => void;
    onSave: (channel: ModelChannel) => void;
};

export function ChannelEditorDrawer({ channel, groupId, isNew, trigger, saving, signal, onClose, onSave }: Props) {
    const [draft, setDraft] = useState(channel);
    const [selectedId, setSelectedId] = useState(groupId);
    const activeGroup = draft.groups.find((group) => group.id === selectedId) ?? draft.groups[0];
    const close = () => { if (!saving) onClose(); };
    const save = () => {
        const name = draft.name.trim();
        const baseUrl = draft.baseUrl.trim();
        if (baseUrl && (!URL.canParse(baseUrl) || !["http:", "https:"].includes(new URL(baseUrl).protocol))) {
            toast.warning("服务地址需要以 http:// 或 https:// 开头。", workbenchMessageOptions.warning);
            return;
        }
        if (!name || saving) return;
        onSave({ ...draft, name, baseUrl, groups: draft.groups.map((group) => ({ ...group, apiKey: group.apiKey.trim() })) });
    };

    return <Sheet open onOpenChange={(open) => { if (!open) close(); }}>
        <SheetContent container={trigger?.closest<HTMLElement>('[role="dialog"]')} showCloseButton={false} aria-describedby={undefined}
            className={`${styles.channels} settings-network generation-workspace-controls workbench-dialog z-[1100] gap-0 bg-(--workbench-elevated-panel) outline-none data-[side=right]:w-[min(680px,100vw)] data-[side=right]:sm:max-w-none`}
            overlayClassName="z-[1100] bg-black/35 supports-backdrop-filter:backdrop-blur-none"
            onEscapeKeyDown={(event) => { event.stopPropagation(); if (saving) event.preventDefault(); }}
            onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (!signal.aborted && trigger?.isConnected) trigger.focus({ preventScroll: true });
            }}>
            <SheetHeader className="flex-row items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
                <div className="min-w-0">
                    <SheetTitle className="truncate font-semibold">{isNew ? "新增渠道" : "编辑渠道"}</SheetTitle>
                    <p className="m-0 mt-1 text-xs text-muted-foreground">配置连接与模型，保存后应用到工作台。</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <SheetClose asChild><Button type="button" size="sm" variant="outline" disabled={saving}>取消</Button></SheetClose>
                    <Button type="button" size="sm" disabled={saving || !draft.name.trim()} aria-busy={saving} onClick={save}>
                        {saving && <LoaderCircle aria-hidden className="size-4 animate-spin" />}保存渠道
                    </Button>
                    <SheetClose asChild><Button type="button" size="icon-sm" variant="ghost" aria-label="关闭渠道编辑" disabled={saving}><X aria-hidden className="size-4" /></Button></SheetClose>
                </div>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto" inert={saving}>
                <div className="grid gap-3 border-b border-(--channel-line) px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                    <label className="grid gap-1.5 text-xs font-medium">渠道名称
                        <Input className="settings-network-field" value={draft.name} onChange={(event) => {
                            const name = event.target.value;
                            setDraft((current) => ({ ...current, name }));
                        }} />
                    </label>
                    <label className="grid gap-1.5 text-xs font-medium">服务地址
                        <Input className="settings-network-field" value={draft.baseUrl} placeholder="https://api.example.com" onChange={(event) => {
                            const baseUrl = event.target.value;
                            setDraft((current) => ({ ...current, baseUrl }));
                        }} />
                    </label>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-b border-(--channel-line) px-4 py-3">
                    <span className="text-xs font-medium">Key 分组</span>
                    <Select value={activeGroup?.id ?? ""} onValueChange={setSelectedId}>
                        <SelectTrigger aria-label="选择 Key 分组" className={`${styles.channelSelect} max-w-56`}><SelectValue placeholder="选择分组" /></SelectTrigger>
                        <SelectContent>{draft.groups.map((group) => <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button type="button" size="sm" variant="ghost" onClick={() => {
                        const group = createModelGroup({ name: `分组 ${draft.groups.length + 1}` });
                        setDraft((current) => ({ ...current, groups: [...current.groups, group] }));
                        setSelectedId(group.id);
                    }}><Plus aria-hidden className="size-3.5" />新增分组</Button>
                    {activeGroup && <ChannelRemoveConfirmation question={`删除分组「${activeGroup.name}」及其中的模型？`} onConfirm={() => {
                        setDraft((current) => ({ ...current, groups: current.groups.filter((group) => group.id !== activeGroup.id) }));
                        setSelectedId(undefined);
                    }}>
                        <Button type="button" size="sm" variant="ghost" className={styles.channelDelete}>删除分组</Button>
                    </ChannelRemoveConfirmation>}
                </div>
                {activeGroup ? <ChannelEditorPanel key={activeGroup.id} channel={draft} groupId={activeGroup.id} onChange={setDraft} />
                    : <p className="px-4 py-8 text-center text-sm text-muted-foreground">添加 Key 分组后即可配置密钥和模型。</p>}
            </div>
        </SheetContent>
    </Sheet>;
}
