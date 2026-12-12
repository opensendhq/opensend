import {
  DASHBOARD_FIELD_KINDS,
  DASHBOARD_LONG_FIELD_ROWS,
  DASHBOARD_WHEN_INPUT,
} from '@/constants/dashboard-lists'
import type { DashboardCreateFieldRowProps } from '@/types/interfaces/dashboard-lists'
import { FileTile } from '@repo/ui/components/file-tile'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { Textarea } from '@repo/ui/components/textarea'

export function DashboardCreateFieldRow({
  field,
  inputId,
  value,
  files,
  onChange,
  onFiles,
}: DashboardCreateFieldRowProps) {
  return (
    <div className="grid gap-2" data-demo={field.demo}>
      <Label htmlFor={inputId}>{field.label}</Label>
      {field.kind === DASHBOARD_FIELD_KINDS.SELECT ? (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger id={inputId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((option) => (
              <SelectItem key={option.value} value={option.value} description={option.description}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : field.kind === DASHBOARD_FIELD_KINDS.LONG ? (
        <Textarea
          id={inputId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          aria-required={field.required}
          rows={DASHBOARD_LONG_FIELD_ROWS}
        />
      ) : field.kind === DASHBOARD_FIELD_KINDS.FILES ? (
        <>
          <Input
            id={inputId}
            type="file"
            multiple
            onChange={(event) => {
              onFiles([...files, ...Array.from(event.target.files ?? [])])
              event.target.value = ''
            }}
          />
          {files.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {files.map((file, index) => (
                <FileTile
                  key={`${file.name}:${file.size}:${file.lastModified}`}
                  name={file.name}
                  size={file.size}
                  file={file}
                  onRemove={() => onFiles(files.filter((_, position) => position !== index))}
                />
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <Input
          id={inputId}
          type={field.kind === DASHBOARD_FIELD_KINDS.WHEN ? DASHBOARD_WHEN_INPUT : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          aria-required={field.required}
          autoComplete="off"
        />
      )}
    </div>
  )
}
