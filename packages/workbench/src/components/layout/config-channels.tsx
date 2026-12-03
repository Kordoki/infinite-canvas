import { useEffect, useRef, useState } from "react";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import type { ModelChannel } from "@infinite-canvas/shared/channels";
import { channelWrites, createModelChannel, createModelGroup, updateChannels, useConfigStore } from "@workbench/stores/use-config-store";
import { workbenchMessageOptions } from "@workbench/components/ui/sonner";
import { ChannelEditorDrawer } from "./channel-editor-drawer";
import { ChannelRemoveConfirmation } from "./channel-remove-confirmation";

type Editor = { channel: ModelChannel; groupId?: string; isNew: boolean; trigger: HTMLElement | null };

export function ConfigChannels({ signal }: { signal: AbortSignal }) {
    const channels = useConfigStore((state) => state.config.channels);
    const selection = useConfigStore((state) => state.configSelection);
    const [editor, setEditor] = useState<Editor | null>(null);
    const [saving, setSaving] = useState(false);
    const pending = useRef(false);
    const addButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const channel = channels.find((item) => item.id === selection.channelId);
        if (!channel || signal.aborted) return;
        setEditor((current) => current?.channel.id === channel.id && current.groupId === selection.groupId
            ? current
            : { channel, groupId: selection.groupId, isNew: false, trigger: addButton.current });
    }, [channels, selection.channelId, selection.groupId, signal]);

    const close = () => {
        setEditor(null);
        const store = useConfigStore.getState();
        if (store.configSelection.channelId) useConfigStore.setState({ configSelection: { tab: "builtin:channels" } });
    };

    const persist = async (change: (current: ModelChannel[]) => ModelChannel[], onSaved?: () => void) => {
        if (signal.aborted || pending.current) return;
        const previous = useConfigStore.getState().config;
        pending.current = true;
        setSaving(true);
        const write = updateChannels(change(previous.channels));
        const attempted = useConfigStore.getState().config;
        try {
            await Promise.all([write, channelWrites.flush()]);
            if (!signal.aborted) onSaved?.();
        } catch {
            if (useConfigStore.getState().config === attempted) useConfigStore.setState({ config: previous });
            if (!signal.aborted) toast.error("渠道保存失败，请重试。", workbenchMessageOptions.error);
        } finally {
            pending.current = false;
            if (!signal.aborted) setSaving(false);
        }
    };

    return <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--channel-line) pb-4">
            <div>
                <h2 className="m-0 text-lg font-semibold">模型渠道</h2>
                <p className="mt-1 text-sm text-muted-foreground">管理服务地址、密钥分组与可用模型。</p>
            </div>
            <Button ref={addButton} type="button" size="sm" disabled={saving} onClick={(event) => setEditor({
                channel: createModelChannel({ name: `渠道 ${channels.length + 1}`, groups: [createModelGroup({ name: "默认分组" })] }),
                isNew: true,
                trigger: event.currentTarget,
            })}><Plus aria-hidden className="size-4" />新增渠道</Button>
        </div>
        <ul className="m-0 grid list-none gap-2.5 px-0 py-4">
            {channels.map((channel) => {
                const groups = channel.groups.length;
                const models = channel.groups.reduce((total, group) => total + group.models.length, 0);
                return <li key={channel.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-(--channel-line) px-4 py-3">
                    <div className="min-w-0 flex-1">
                        <h3 className="m-0 truncate text-sm font-semibold">{channel.name || "未命名渠道"}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{groups} 个分组 · {models} 个模型</p>
                        {channel.baseUrl && <p className="mt-1 truncate text-xs text-muted-foreground" title={channel.baseUrl}>{channel.baseUrl}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                        <Button type="button" size="sm" variant="outline" disabled={saving} aria-label={`编辑渠道 ${channel.name}`} onClick={(event) => setEditor({
                            channel, isNew: false, trigger: event.currentTarget,
                        })}><Pencil aria-hidden className="size-3.5" />编辑</Button>
                        <ChannelRemoveConfirmation question={`删除渠道「${channel.name}」及全部分组？`} onConfirm={() => {
                            void persist((current) => current.length > 1 ? current.filter((item) => item.id !== channel.id) : current);
                        }}>
                            <Button type="button" size="icon-sm" variant="ghost" disabled={saving || channels.length <= 1} aria-label={`删除渠道 ${channel.name}`}>
                                <Trash2 aria-hidden className="size-4 text-destructive" />
                            </Button>
                        </ChannelRemoveConfirmation>
                    </div>
                </li>;
            })}
        </ul>
        {editor && <ChannelEditorDrawer key={editor.channel.id} {...editor} saving={saving} signal={signal} onClose={close} onSave={(channel) => {
            void persist((current) => editor.isNew ? [...current, channel] : current.map((item) => item.id === channel.id ? channel : item), close);
        }} />}
    </div>;
}
