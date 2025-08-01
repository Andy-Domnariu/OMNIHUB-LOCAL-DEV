import { parseStringPromise } from 'xml2js';

export class XmlToJsonConverter {
  /**
   * Converts an XML string into a JSON object.
   * @param xmlData XML string to convert
   * @returns Parsed JSON object
   */
  async convert(xmlData: string): Promise<any> {
    try {
      const result = await parseStringPromise(xmlData, {
        explicitArray: false,
        ignoreAttrs: false,
        mergeAttrs: true,
        tagNameProcessors: [XmlToJsonConverter.stripNamespace],
      });
      return result;
    } catch (error) {
      console.error('Error converting XML to JSON:', error);
      throw new Error('XML parsing failed');
    }
  }

  /**
   * Removes namespace prefixes from tag names.
   * Example: 'SOAP-ENV:Body' => 'Body'
   * @param tag Tag name to process
   * @returns Tag name without namespace
   */
  private static stripNamespace(tag: string): string {
    return tag.replace(/^.*:/, '');
  }
}
