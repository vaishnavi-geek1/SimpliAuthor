import { Block, CodeExampleContent } from '@/types/course';
import { BlockEditorProps } from '../registry';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import Editor from '@monaco-editor/react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const CodeExampleEditor: React.FC<BlockEditorProps> = ({ block, onBlockUpdate }) => {
    const content = block.content as CodeExampleContent;

    const languages = [
        { label: 'Plain Text', value: 'plaintext' },
        { label: 'HTML', value: 'html' },
        { label: 'CSS', value: 'css' },
        { label: 'JavaScript', value: 'javascript' },
        { label: 'TypeScript', value: 'typescript' },
        { label: 'JSON', value: 'json' },
        { label: 'Python', value: 'python' },
        { label: 'Java', value: 'java' },
        { label: 'SQL', value: 'sql' },
        { label: 'PHP', value: 'php' },
        { label: 'Bash', value: 'shell' },
    ];

    const handleChange = (newContent: Partial<CodeExampleContent>) => {
        onBlockUpdate({
            ...block,
            content: { ...content, ...newContent }
        });
    };

    return (
        <div className="space-y-6 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4 px-1">
                    <Label htmlFor="code-content" className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        Code Content
                    </Label>
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">Language:</span>
                            <Select
                                value={content.language || 'plaintext'}
                                onValueChange={(val) => handleChange({ language: val })}
                            >
                                <SelectTrigger className="h-7 w-28 text-[10px] bg-white border-slate-200">
                                    <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                                <SelectContent>
                                    {languages.map(lang => (
                                        <SelectItem key={lang.value} value={lang.value} className="text-xs">
                                            {lang.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="group relative rounded-xl overflow-hidden bg-[#1e1e1e] border border-slate-800 shadow-xl transition-all focus-within:ring-2 focus-within:ring-emerald-500/20">
                    {/* Terminal Header */}
                    <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-slate-800/50">
                        <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                            <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                                {languages.find(l => l.value === (content.language || 'plaintext'))?.label || 'Editor'}
                            </span>
                        </div>
                    </div>

                    <div className="h-[400px] w-full">
                        <Editor
                            height="100%"
                            language={content.language || 'plaintext'}
                            theme="vs-dark"
                            value={content.code || ''}
                            onChange={(value) => handleChange({ code: value || '' })}
                            options={{
                                minimap: { enabled: false },
                                fontSize: 13,
                                lineNumbers: 'on',
                                roundedSelection: false,
                                scrollBeyondLastLine: false,
                                readOnly: false,
                                automaticLayout: true,
                                padding: { top: 16, bottom: 16 },
                                fontFamily: 'var(--font-mono)',
                            }}
                        />
                    </div>

                    {/* Terminal Footer */}
                    <div className="px-4 py-1.5 bg-[#252526] border-t border-slate-800/50 flex justify-end">
                        <span className="text-[9px] font-mono text-slate-500 uppercase">Spaces: 2 &nbsp; UTF-8</span>
                    </div>
                </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200/60">
                <Label htmlFor="supporting-text" className="text-sm font-bold text-slate-800">
                    Supporting Text
                </Label>
                <Input
                    id="supporting-text"
                    placeholder="Briefly explain this code snippet..."
                    value={content.supportingText || ''}
                    onChange={(e) => handleChange({ supportingText: e.target.value })}
                    className="bg-white border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-lg h-11"
                />
            </div>
        </div>
    );
};

export default CodeExampleEditor;
