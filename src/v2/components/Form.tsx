import React, {
  useEffect,
  useImperativeHandle,
  useMemo,
  useReducer,
  useRef,
} from "react";
import {
  Input,
  type ColorInputProps,
  type NumberInputProps,
  type SelectProps,
  type TextAreaProps,
  type TextInputProps,
} from "./inputs.js";

type DirectionsType = "row" | "col";

type FormConfigType = {
  group: boolean;
};

type ColorInputConfigProps = Omit<ColorInputProps, "value" | "onValueChange">;
type NumberInputConfigProps = Omit<NumberInputProps, "value" | "onValueChange">;

// type OnChangeDispatchType = React.ActionDispatch<
//   [action: { type: string; payload: any }]
// >;

type NumberInputConfig = Omit<NumberInputConfigProps, "onChange"> & {
  onChange?: (
    value: number | null,
    // dispatch: OnChangeDispatchType,
  ) => void;
};

type ColorInputConfig = Omit<ColorInputConfigProps, "onChange"> & {
  onChange?: (
    value: string,
    // dispatch: OnChangeDispatchType
  ) => void;
};

type TextAreaInputConfig = Omit<TextAreaProps, "onChange"> & {
  onChange?: (
    value: string,
    // e: React.ChangeEvent<HTMLTextAreaElement, HTMLTextAreaElement>,
    // dispatch: OnChangeDispatchType,
  ) => void;
};

type SelectInputConfig = Omit<SelectProps, "onChange"> & {
  onChange?: (
    value: string,
    // e: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>,
    // dispatch: OnChangeDispatchType,
  ) => void;
};

type InputConfig = Omit<TextInputProps, "onChange"> & {
  onChange?: (
    value: string,
    // e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
    // dispatch: OnChangeDispatchType,
  ) => void;
};

type CustomConfig = {
  Component: React.ComponentType<{
    value: any;
    onChange: (value: any) => void;
    props?: Record<string, any>;
  }>;
  onChange: (value: any) => void;
  props?: Record<string, any>;
};

type FormFieldType =
  | {
      id?: string;
      key: string;
      label: string;
      type: "number";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: NumberInputConfig;
    }
  | {
      id?: string;
      key: string;
      label: string;
      type: "color";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: ColorInputConfig;
    }
  | {
      id?: string;
      key: string;
      label: string;
      type: "textarea";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: TextAreaInputConfig;
    }
  | {
      id?: string;
      key: string;
      label: string;
      type: "select";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: SelectInputConfig;
    }
  | {
      id?: string;
      key: string;
      label: string;
      type:
        | "checkbox"
        | "date"
        | "datetime-local"
        | "email"
        | "file"
        | "image"
        | "month"
        | "password"
        | "radio"
        | "range"
        | "search"
        | "tel"
        | "text"
        | "time"
        | "url"
        | "week";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: InputConfig;
    }
  | {
      id?: string;
      key: string;
      label: string;
      type: "custom";
      layout?: "inline" | "stack";
      hint?: string;
      error?: string;
      config?: CustomConfig;
    };

type FormDataType = Record<string, any>;

type FormFieldsUngroupType = {
  id?: string;
  dir: DirectionsType;
  fields: FormFieldType[];
}[];

type FormFieldsGroupType = {
  id?: string;
  groupName: string;
  groupFields: {
    id?: string;
    dir: DirectionsType;
    fields: FormFieldType[];
  }[];
}[];

type FormPropsType =
  | {
      formConfig: FormConfigType & { group: true };
      formFields: FormFieldsGroupType;
      formData?: FormDataType;
      ref?: React.Ref<FormRef>;
    }
  | {
      formConfig: FormConfigType & { group: false };
      formFields: FormFieldsUngroupType;
      formData?: FormDataType;
      ref?: React.Ref<FormRef>;
    };

export type FormRef = {
  getValues: () => Record<string, unknown>;
};

const DIR_CN: Record<DirectionsType, string> = {
  row: "flex-row gap-2",
  col: "flex-col gap-1",
};

const formReducer = (
  state: FormDataType,
  action: { type: string; payload: any },
) => {
  if (action.type === "ALL") return action.payload;
  return { ...state, [action.type]: action.payload };
};

function Form({
  formConfig = { group: true },
  formFields,
  formData = {},
  ref,
}: FormPropsType) {
  const [formState, dispatch] = useReducer(formReducer, formData);
  const isFirstRender = useRef(true);

  useImperativeHandle(
    ref,
    () => ({
      getValues: () => formState,
    }),
    [formState],
  );

  useEffect(() => {
    dispatch({ type: "ALL", payload: formData });
  }, [formData]);

  useEffect(() => {
    isFirstRender.current = false;
  }, []);

  const generateFormFieldsWithId = (
    formGroup: boolean,
    formFields: FormFieldsGroupType | FormFieldsUngroupType,
  ) => {
    return formGroup
      ? (formFields as FormFieldsGroupType).map((item) => ({
          ...item,
          groupFields: item.groupFields.map((iItem) => ({
            ...iItem,
            id: crypto.randomUUID(),
            fields: iItem.fields.map((iiItem) => ({
              ...iiItem,
              id: crypto.randomUUID(),
            })),
          })),
        }))
      : (formFields as FormFieldsUngroupType).map((item) => ({
          ...item,
          id: crypto.randomUUID(),
          fields: item.fields.map((iItem) => ({
            ...iItem,
            id: crypto.randomUUID(),
          })),
        }));
  };

  const updateFormFields = (
    formGroup: boolean,
    formFields: FormFieldsGroupType | FormFieldsUngroupType,
    formFieldsWithId: FormFieldsGroupType | FormFieldsUngroupType,
  ) => {
    return formGroup
      ? (formFieldsWithId as FormFieldsGroupType).map((item, index) => ({
          ...item,
          ...formFields[index],
          groupFields: item.groupFields.map((iItem, iIndex) => ({
            ...iItem,
            ...(formFields as FormFieldsGroupType)[index]!.groupFields[iIndex],
            fields: iItem.fields.map((iiItem, iiIndex) => ({
              ...iiItem,
              ...(formFields as FormFieldsGroupType)[index]!.groupFields[
                iIndex
              ]!.fields[iiIndex],
            })),
          })),
        }))
      : (formFieldsWithId as FormFieldsUngroupType).map((item, index) => ({
          ...item,
          ...formFields[index],
          fields: item.fields.map((iItem, iIndex) => ({
            ...iItem,
            ...(formFields as FormFieldsUngroupType)[index]!.fields[iIndex],
          })),
        }));
  };

  const formFieldsWithId = useMemo(
    () => generateFormFieldsWithId(formConfig.group, formFields),
    [],
  );

  const newFormFields = useMemo(
    () => updateFormFields(formConfig.group, formFields, formFieldsWithId),
    [formData, formFields, formConfig.group],
  );

  return (
    <form>
      {formConfig.group === true
        ? (newFormFields as FormFieldsGroupType).map((group, index) => (
            <div
              key={group.groupName.replace(/\s/g, "").concat(String(index))}
              // className="mb-4"
            >
              <div className="mb-2 flex gap-2 items-center text-foreground-secondary after:flex-1 after:h-px after:border after:border-border-subtle">
                {group.groupName}
              </div>
              <div className="flex flex-col px-2">
                {group.groupFields.map((item) => (
                  <FieldsRenderer
                    key={item.id}
                    formState={formState}
                    dispatch={dispatch}
                    field={item}
                    group
                    single={
                      group.groupFields.length === 1 && item.fields.length === 1
                    }
                  />
                ))}
              </div>
            </div>
          ))
        : (newFormFields as FormFieldsUngroupType).map((item) => (
            <FieldsRenderer
              key={item.id}
              formState={formState}
              dispatch={dispatch}
              field={item}
              group={false}
              single={newFormFields.length === 1 && item.fields.length === 1}
            />
          ))}
    </form>
  );
}

function FieldsRenderer({
  formState,
  dispatch,
  field: item,
  group,
  single = false,
}: {
  formState: FormDataType;
  dispatch: React.ActionDispatch<
    [
      action: {
        type: string;
        payload: any;
      },
    ]
  >;
  field: FormFieldsUngroupType[number];
  group: boolean;
  single?: boolean;
}) {
  return (
    <div
      className={`flex ${DIR_CN[item.dir]} ${single ? "" : group ? "mb-2" : "mb-4"}`}
    >
      {item.fields.map(
        ({ id, key, label, type, hint, error, layout = "stack", config }) => {
          const CustomComponent = (config as CustomConfig).Component;
          return (
            <Input.Field
              key={id}
              label={label}
              htmlFor={key}
              className="w-full text-sm"
              labelClassName="flex-1"
              layout={layout}
              hint={hint}
              error={error}
            >
              {type === "custom" ? (
                <CustomComponent
                  value={formState[key]}
                  onChange={(config as CustomConfig).onChange}
                  props={{ ...(config as CustomConfig).props }}
                />
              ) : type === "select" ? (
                <Input.Select
                  {...(config as SelectInputConfig)}
                  id={key}
                  value={formState[key]}
                  onChange={(e) => {
                    const value = e.target.value;
                    dispatch({ type: key, payload: value });
                    if (config?.onChange) config?.onChange?.(value);
                  }}
                />
              ) : type === "textarea" ? (
                <Input.TextArea
                  {...(config as TextAreaInputConfig)}
                  id={key}
                  value={formState[key]}
                  onChange={(e) => {
                    const value = e.target.value;
                    dispatch({ type: key, payload: value });
                    if (config?.onChange) config?.onChange?.(value);
                  }}
                />
              ) : type === "number" ? (
                <Input.Number
                  {...(config as NumberInputConfig)}
                  id={key}
                  value={formState[key]}
                  onValueChange={(value) => {
                    dispatch({ type: key, payload: value });
                    if (config?.onChange) config?.onChange?.(value);
                  }}
                />
              ) : type === "color" ? (
                <Input.Color
                  {...(config as ColorInputConfig)}
                  id={key}
                  value={formState[key]}
                  onValueChange={(value) => {
                    dispatch({ type: key, payload: value });
                    if (config?.onChange) config?.onChange?.(value);
                  }}
                />
              ) : (
                <Input.Text
                  {...(config as InputConfig)}
                  id={key}
                  value={formState[key]}
                  onChange={(e) => {
                    const value = e.target.value;
                    dispatch({ type: key, payload: value });
                    if (config?.onChange) config?.onChange?.(value);
                  }}
                />
              )}
            </Input.Field>
          );
        },
      )}
    </div>
  );
}

export default Form;
