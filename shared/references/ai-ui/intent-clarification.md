<!-- Generated from huawei-partner-ai-ui@0.4.0 (0d072531307fbc82c9b37efc847d88ad752e722a) — do not edit. -->

# IntentClarification — `IntentClarification`

包：`huawei-partner-ai-ui@0.4.0` · commit：`0d072531307fbc82c9b37efc847d88ad752e722a` · dirty：false

资格（包内声明）：channel=unknown；stableEligible=unknown；targetProductionEligible=unknown。元数据和示例不授予发布或生产批准。

## 组件预览

[Open in Studio](http://localhost:4178/overview.html?page=intent-clarification#intent-clarification-example)

```json
{
  "id": "intent-clarification",
  "label": "IntentClarification",
  "summary": null,
  "group": "component",
  "publicImport": {
    "moduleName": "huawei-partner-ai-ui",
    "exportName": "IntentClarification"
  },
  "status": {
    "maturity": null,
    "deliveryEligibility": null,
    "unsupported": [
      {
        "code": "AI_RELEASE_STATUS_UNDECLARED",
        "reason": "The owning AI UI release metadata declares version/source identity but no component maturity or delivery-eligibility status."
      }
    ]
  },
  "source": {
    "package": "huawei-partner-ai-ui",
    "version": "0.4.0",
    "commit": "0d072531307fbc82c9b37efc847d88ad752e722a"
  },
  "unsupported": [
    {
      "code": "CATALOG_SUMMARY_UNAVAILABLE",
      "reason": "The owning overview catalog has no dedicated summary for this public export; no new prose is invented."
    }
  ]
}
```

## 变体与状态

案例来自包内预览清单；controls 不推导为组件 props。

```json
{
  "caseCoverage": {
    "status": "unavailable",
    "scope": "Direct public-component imports and actual template tags in existing preview Vue files; runtime props and indirect child cases are not inferred.",
    "unsupported": [
      {
        "code": "DIRECT_PREVIEW_CASE_UNAVAILABLE",
        "reason": "No direct imported public-component template usage was found in preview sources; an indirect interaction is not invented as a standalone case."
      }
    ]
  },
  "cases": []
}
```

## 使用场景

包内列出预览案例及覆盖范围；不推导额外适用场景或复制示例源码。

## 使用规范与API

以下为包内声明；缺失的签名或类型不作推断。

```json
{
  "props": {
    "options": {
      "type": "readonly ChatSuggestion[]",
      "required": true,
      "default": {
        "kind": "undefined"
      }
    },
    "disabled": {
      "type": "boolean",
      "required": false,
      "default": {
        "kind": "literal",
        "value": false
      }
    }
  },
  "events": [
    "select"
  ],
  "eventDetails": {
    "select": {
      "signature": "(option: ChatSuggestion) => void",
      "parameters": [
        {
          "name": "option",
          "type": "ChatSuggestion",
          "optional": false,
          "rest": false
        }
      ]
    }
  },
  "slots": [],
  "slotDetails": {},
  "exposed": []
}
```
